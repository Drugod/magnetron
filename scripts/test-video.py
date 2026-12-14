"""Offline video safety and actual bundled mux/probe tests; no public downloads."""
import importlib.util,io,json,os,pathlib,subprocess,sys,tempfile,threading,time,unittest,contextlib,shutil
from unittest.mock import patch
ROOT=pathlib.Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('video_worker',ROOT/'src-tauri/v2/video_worker.py')
m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
class VideoSafety(unittest.TestCase):
    def setUp(self):m.STOP.clear();m.RATE=0
    def test_canonical_and_unsafe_links(self):
        self.assertEqual(m.canonical('https://www.youtube.com/watch?v=abcdefgh_-1')[1],'abcdefgh_-1')
        for uri in ('file:///tmp/a','https://youtube.com.evil.test/watch?v=abcdefgh_-1','https://user@www.youtube.com/watch?v=abcdefgh_-1','https://www.youtube.com/watch?v=abcdefgh_-1&v=abcdefgh_-2'):
            with self.assertRaises(ValueError):m.canonical(uri)
    def test_publish_preserves_collisions_and_resumes_identical_payload(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=pathlib.Path(tmp);source=root/'private';source.write_bytes(b'video payload')
            target=root/'video.mkv';m.publish(source,target,'abcdefgh_-1')
            self.assertEqual(target.read_bytes(),source.read_bytes())
            m.publish(source,target,'abcdefgh_-1')
            target.write_bytes(b'unrelated user data')
            with self.assertRaises(ValueError):m.publish(source,target,'abcdefgh_-1')
            self.assertEqual(target.read_bytes(),b'unrelated user data')
            self.assertEqual(sorted(p.name for p in root.iterdir()),['private','video.mkv'])
    def test_cancel_during_publication_removes_only_owned_temporary(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=pathlib.Path(tmp);source=root/'private';source.write_bytes(b'x'*4096)
            other=root/'user.txt';other.write_bytes(b'keep');m.STOP.set()
            with self.assertRaises(InterruptedError):m.publish(source,root/'output.mkv','abcdefgh_-1')
            self.assertEqual(sorted(p.name for p in root.iterdir()),['private','user.txt'])
    def test_recovery_removes_only_the_original_owned_publication_partial(self):
        with tempfile.TemporaryDirectory() as tmp:
            root=pathlib.Path(tmp);journal=root/'publish.json';partial=root/'.magnetron-abcdefgh_-1-fixture.part'
            partial.write_bytes(b'interrupted copy');info=partial.stat()
            record={'folder':str(root),'name':partial.name,'identity':[info.st_dev,info.st_ino]}
            journal.write_text(json.dumps(record),encoding='utf-8')
            m.clean_interrupted_publication(journal,root,'abcdefgh_-1')
            self.assertFalse(partial.exists())
            partial.write_bytes(b'unrelated replacement')
            record['identity']=[-1,-1];journal.write_text(json.dumps(record),encoding='utf-8')
            m.clean_interrupted_publication(journal,root,'abcdefgh_-1')
            self.assertEqual(partial.read_bytes(),b'unrelated replacement')
            outside=root/'keep.txt';outside.write_bytes(b'keep')
            record['name']='../keep.txt';journal.write_text(json.dumps(record),encoding='utf-8')
            m.clean_interrupted_publication(journal,root,'abcdefgh_-1')
            self.assertEqual(outside.read_bytes(),b'keep')
    def test_limiter_can_be_interrupted_without_waiting_for_old_limit(self):
        m.RATE=1;m.NEXT=0
        task=type('Task',(),{})();done=threading.Event()
        def throttle():
            try:m.limited(task,0,0,1024)
            except InterruptedError:done.set()
        thread=threading.Thread(target=throttle);thread.start();time.sleep(.02);m.STOP.set();thread.join(1)
        self.assertFalse(thread.is_alive());self.assertTrue(done.is_set())
    def test_real_bundled_mux_and_probe(self):
        runtime=pathlib.Path(os.environ.get('MAGNETRON_VIDEO_RUNTIME',str(ROOT/('vendor/v2-runtime' if os.name=='nt' else 'vendor/native/v2'))))
        tools=runtime/'video-tools';suffix='.exe' if os.name=='nt' else ''
        self.assertTrue((tools/('ffmpeg'+suffix)).is_file(),'Prepare the bundled video tools first')
        with tempfile.TemporaryDirectory() as tmp:
            root=pathlib.Path(tmp);raw=root/'input.yuv';raw.write_bytes(bytes([80])*16*16+bytes([128])*128)
            output=root/'video.mkv'
            subprocess.run([str(tools/('ffmpeg'+suffix)),'-v','error','-f','rawvideo','-pixel_format','yuv420p','-video_size','16x16','-framerate','1','-i',str(raw),'-c:v','copy','-allow_raw_vfw','1',str(output)],check=True,capture_output=True,timeout=30)
            result=subprocess.run([str(tools/('ffprobe'+suffix)),'-v','error','-show_entries','stream=codec_type','-of','json',str(output)],check=True,capture_output=True,timeout=30)
            self.assertTrue(any(s['codec_type']=='video' for s in json.loads(result.stdout)['streams']))
            node=subprocess.run([str(tools/('node'+suffix)),'--version'],check=True,capture_output=True,timeout=10)
            self.assertEqual(node.stdout.strip(),b'v24.22.1')
            sys.path.insert(0,str(runtime/'video-packages'))
            import yt_dlp,yt_dlp_ejs
            self.assertTrue(yt_dlp.YoutubeDL)
            # Exercise the actual worker pipeline with a controlled extractor;
            # muxing, probing, destination publication and JSON events remain real.
            stage=root/'stage';stage.mkdir();dest=root/'downloads';dest.mkdir()
            for provider,uri,identifier in [
                ('youtube','https://www.youtube.com/watch?v=abcdefgh_-1','abcdefgh_-1'),
                ('instagram','https://www.instagram.com/p/IGdemo_-123/','IGdemo_-123')]:
                with self.subTest(provider=provider):
                    current_stage=stage/provider;current_stage.mkdir()
                    current_dest=dest/provider;current_dest.mkdir()
                    request={'uri':uri,'folder':str(current_dest.resolve()),'staging':str(current_stage.resolve()),'quality':720}
                    class Extractor:
                        def __init__(self,options):self.options=options;self.attempt=0
                        def __enter__(self):return self
                        def __exit__(self,*args):pass
                        def build_format_selector(self,expression):return expression
                        def extract_info(self,uri,download,process):
                            assert not download and not process
                            if provider=='youtube':assert '[height<=720]' in self.options['format']
                            else:assert 'best[height<=?720]/best[width<=?720]' in self.options['format'] and self.options['sleep_interval_requests']>=2
                            assert self.options['retry_sleep_functions']['http'](n=1)==3
                            assert self.options['retry_sleep_functions']['fragment'](n=99)==30
                            assert self.options['noplaylist'] and not self.options['remote_components']
                            assert self.options['allowed_extractors']==['^Instagram$' if provider=='instagram' else '^Youtube$']
                            assert self.options['cookiefile'] is None and self.options['cookiesfrombrowser'] is None
                            assert not self.options['usenetrc'] and not self.options['plugin_dirs']
                            return {'id':identifier,'title':'Safe / video title','formats':[{'url':'https://media.invalid/a?token=SECRET'},{'url':'https://media.invalid/b?token=SECRET'}]}
                        def process_ie_result(self,info,download):
                            assert download and info['id']==identifier
                            if provider=='instagram':
                                ids=[f['format_id'] for f in info['formats']]
                                assert len(set(ids))==2 and all(len(v)<=24 and 'SECRET' not in v for v in ids)
                                assert len('payload.complete.'+'+'.join(ids)+'.f'+ids[0]+'.mp4.part')<110
                            if provider=='instagram' and not self.attempt:
                                from yt_dlp.utils import DownloadError
                                self.attempt+=1
                                raise DownloadError('HTTP Error 500: Internal Server Error')
                            if provider=='instagram':assert self.format_selector.startswith('bestvideo[height<=720]+bestaudio')
                            for hook in self.options['progress_hooks']:
                                hook({'status':'downloading','info_dict':info,'downloaded_bytes':1,'total_bytes':output.stat().st_size})
                            final=current_stage/'payload.mkv';shutil.copyfile(output,final)
                            return {**info,'filepath':str(final)}
                    events=io.StringIO();m.STOP.clear()
                    with patch.object(m,'__file__',str(runtime/'video_worker.py')),patch.object(m,'commands',lambda:None),patch.object(m.sys,'stdin',io.StringIO(json.dumps(request)+'\n')),patch.object(yt_dlp,'YoutubeDL',Extractor),patch.object(m.STOP,'wait',return_value=False),contextlib.redirect_stdout(events):
                        m.main()
                    messages=[json.loads(line) for line in events.getvalue().splitlines()]
                    self.assertEqual(messages[-1]['kind'],'completed')
                    self.assertEqual(any(e.get('state')=='retrying' for e in messages),provider=='instagram')
                    metadata_events=[event for event in messages if event['kind']=='metadata']
                    self.assertEqual(metadata_events[0]['name'],'Safe / video title')
                    self.assertEqual(metadata_events[0]['files'],[])
                    metadata=metadata_events[-1]
                    self.assertIs(metadata['published'],True)
                    self.assertEqual(len(list(current_dest.iterdir())),1)
                    self.assertEqual((current_dest/metadata['files'][0]).read_bytes(),output.read_bytes())
                    self.assertFalse((current_stage/'payload.mkv').exists(),'Completed videos must not retain a duplicate payload')
                    rejected=io.StringIO();m.STOP.clear()
                    with patch.object(m,'__file__',str(runtime/'video_worker.py')),patch.object(m,'commands',lambda:None),patch.object(m.sys,'stdin',io.StringIO(json.dumps(request)+'\n')),patch.object(yt_dlp,'YoutubeDL',Extractor),patch.object(m.STOP,'wait',return_value=False),patch.object(m,'publish',side_effect=FileExistsError('An unrelated file exists')),contextlib.redirect_stdout(rejected):
                        with self.assertRaises(FileExistsError):m.main()
                    rejected_events=[json.loads(line) for line in rejected.getvalue().splitlines()]
                    self.assertFalse(any(e.get('files') for e in rejected_events),'A failed publication must never claim an existing destination file')
    def test_instagram_quality_checks_real_portrait_dimensions_before_publication(self):
        runtime=pathlib.Path(os.environ.get('MAGNETRON_VIDEO_RUNTIME',str(ROOT/('vendor/v2-runtime' if os.name=='nt' else 'vendor/native/v2'))))
        suffix='.exe' if os.name=='nt' else ''
        tools=runtime/'video-tools';ffmpeg=tools/('ffmpeg'+suffix);probe=tools/('ffprobe'+suffix)
        with tempfile.TemporaryDirectory() as temp:
            root=pathlib.Path(temp);raw=root/'input.yuv';raw.write_bytes(bytes([80])*720*1280+bytes([128])*(720*1280//2))
            source=root/'payload.mkv'
            subprocess.run([str(ffmpeg),'-v','error','-f','rawvideo','-pixel_format','yuv420p','-video_size','720x1280','-framerate','1','-i',str(raw),'-c:v','copy','-allow_raw_vfw','1',str(source)],check=True,capture_output=True,timeout=30)
            self.assertEqual(m.validate_instagram_quality(source,probe,1080),source)
            self.assertEqual(m.validate_instagram_quality(source,probe,720),source)
            with self.assertRaisesRegex(ValueError,'Requested format'):
                m.validate_instagram_quality(source,probe,360)
            self.assertTrue(source.is_file())
            # Missing remote dimensions must not prevent a lower valid variant
            # from being tried after the complete source proves too large.
            small=root/'small.mkv';small_raw=root/'small.yuv';small_raw.write_bytes(bytes([80])*360*640+bytes([128])*(360*640//2))
            subprocess.run([str(ffmpeg),'-v','error','-f','rawvideo','-pixel_format','yuv420p','-video_size','360x640','-framerate','1','-i',str(small_raw),'-c:v','copy','-allow_raw_vfw','1',str(small)],check=True,capture_output=True,timeout=30)
            stage=root/'stage';stage.mkdir();dest=root/'destination';dest.mkdir()
            sys.path.insert(0,str(runtime/'video-packages'));import yt_dlp
            seen=[]
            class QualityExtractor:
                def __init__(self,options):self.options=options
                def __enter__(self):return self
                def __exit__(self,*args):pass
                def build_format_selector(self,expression):seen.append(expression);return expression
                def extract_info(self,uri,download,process):return {'id':'IGdemo_-123','title':'Portrait'}
                def process_ie_result(self,info,download):
                    path=stage/'payload.mkv';shutil.copyfile(small if seen else source,path)
                    return {**info,'filepath':str(path)}
            request={'uri':'https://www.instagram.com/p/IGdemo_-123/','folder':str(dest.resolve()),'staging':str(stage.resolve()),'quality':360}
            events=io.StringIO();m.STOP.clear()
            with patch.object(m,'__file__',str(runtime/'video_worker.py')),patch.object(m,'commands',lambda:None),patch.object(m.sys,'stdin',io.StringIO(json.dumps(request)+'\n')),patch.object(yt_dlp,'YoutubeDL',QualityExtractor),patch.object(m.STOP,'wait',return_value=False),contextlib.redirect_stdout(events):m.main()
            self.assertEqual(len(seen),1);self.assertTrue(seen[0].startswith('bestvideo[height<=360]+bestaudio'))
            self.assertEqual(json.loads(events.getvalue().splitlines()[-1])['kind'],'completed')
            final=next(dest.iterdir());video=next(s for s in m.probe_streams(final,probe) if s.get('codec_type')=='video')
            self.assertEqual((video['width'],video['height']),(360,640))
        for message in ['HTTP Error 500: Internal Server Error','HTTP Error 503: Service Unavailable','Did not get any data blocks']:
            error=m.public_error('https://instagram.com/p/IGdemo_-123/',ValueError(message+' https://media.invalid/?SECRET'))
            self.assertIn('servidor',error);self.assertNotIn('privado',error);self.assertNotIn('SECRET',error)
        error=m.public_error('https://instagram.com/p/IGdemo_-123/',ValueError('HTTP Error 429: Too Many Requests'))
        self.assertIn('limitado',error)
    def test_instagram_identity_collections_and_redacted_errors(self):
        for kind in ['reel','reels','p','tv']:
            self.assertEqual(m.canonical(f'https://instagram.com/{kind}/IGdemo_-123/?utm_source=tracking&cnvx=private'),
                ('https://www.instagram.com/p/IGdemo_-123/','instagram--IGdemo_-123'))
        for uri in ['https://instagram.com.evil.test/p/ABC/','https://user@instagram.com/p/ABC/','https://instagram.com:8443/p/ABC/','https://instagram.com/stories/user/1/','https://instagram.com/user/','https://instagram.com/share/reel/ABC/','https://instagram.com/p/ABC%2fdef/','https://instagram.com/p/ABC/extra/']:
            with self.assertRaises(ValueError):m.canonical(uri)
        for info in [{'_type':'playlist','id':'IGdemo_-123','entries':[]},{'_type':'url','id':'IGdemo_-123'},{'id':'different'}]:
            with self.assertRaises(ValueError):m.validate_info(info,'instagram--IGdemo_-123')
        m.validate_info({'id':'IGdemo_-123'},'instagram--IGdemo_-123')
        for code in ['instagram-X','instagram--']:
            self.assertFalse(m.is_instagram(code));m.validate_info({'id':code},code)
        error=m.public_error('https://www.instagram.com/reel/IGdemo_-123/',ValueError('signed-url?token=SECRET'))
        self.assertIn('Instagram',error);self.assertNotIn('SECRET',error)
        quality_error=m.public_error('https://instagram.com/p/IGdemo_-123/',ValueError('Requested format is not available'))
        self.assertIn('calidad',quality_error);self.assertNotIn('privado',quality_error)
if __name__=='__main__':unittest.main()
