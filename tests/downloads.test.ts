// @vitest-environment jsdom
import { it, expect, vi } from "vitest";
const api = vi.hoisted(() => ({
  invoke: vi.fn(),
  listen: vi.fn(async () => () => {}),
}));
vi.mock("@tauri-apps/api/core", () => ({
  invoke: api.invoke,
  isTauri: () => true,
}));
vi.mock("@tauri-apps/api/event", () => ({ listen: api.listen }));
import { setupDownloads, type Download } from "../src/downloads";
import { defaults } from "../src/model";
it("imports pasted links using the saved destination and separates list removal from confirmed file deletion", async () => {
  vi.spyOn(window, "setInterval").mockReturnValue(0);
  document.body.innerHTML =
    '<nav><button id="nav-search"></button></nav><div class="workspace"><main id="search-view"><form id="search-form"><textarea id="query"></textarea><button id="search-button"></button></form></main></div>';
  const sample: Download = {
    id: "ed2k:test:123",
    name: "Mi archivo.pdf",
    folder: "C:\\Downloads",
    state: "completed",
    completed_bytes: 123,
    total_bytes: 123,
    download_speed: 0,
    upload_speed: 0,
    error: null,
  };
  let rows = [sample];
  let cfg = { ...defaults };
  api.invoke.mockImplementation(
    async (command: string, args?: Record<string, unknown>) => {
      if (command === "list_downloads") return rows;
      if (command === "take_download_links") return [];
      if (command === "get_settings") return cfg;
      if (command === "choose_download_folder") return "C:\\Downloads";
      if (command === "set_download_folder") {
        cfg = { ...cfg, download_folder: args!.folder as string };
        return cfg;
      }
      if (command === "parse_download_links")
        return [
          { uri: "ed2k://test", name: "Archivo" },
          { uri: "magnet:test", name: "Torrent" },
        ];
      if (command === "remove_download") {
        rows = [];
        return;
      }
      return "added";
    },
  );
  const manager = setupDownloads(vi.fn());
  manager.show();
  expect(document.querySelectorAll("#search-view textarea")).toHaveLength(1);
  expect(document.querySelector("#download-links-form")).toBeNull();
  expect(
    document.querySelector("#downloads-view #download-links-form"),
  ).toBeNull();
  expect(document.querySelector("#nav-paste-links")).toBeNull();
  await vi.waitFor(() =>
    expect(document.querySelector("tbody")!.textContent).toContain(
      "Mi archivo.pdf",
    ),
  );
  document.querySelector("tbody tr")!.dispatchEvent(
    new MouseEvent("contextmenu", {
      bubbles: true,
      cancelable: true,
      clientX: 30,
      clientY: 50,
    }),
  );
  const menuButton = (text: string) =>
    Array.from(
      document.querySelectorAll<HTMLButtonElement>('[role="menu"] button'),
    ).find((b) => b.textContent!.includes(text))!;
  menuButton("Eliminar también").click();
  expect(api.invoke.mock.calls.some(([c]) => c === "remove_download")).toBe(
    false,
  );
  const confirmation = document.querySelector<HTMLElement>(
    ".download-delete-confirmation",
  )!;
  expect(confirmation.hidden).toBe(false);
  expect(confirmation.textContent).toContain("carpeta de destino");
  Array.from(confirmation.querySelectorAll("button"))
    .find((b) => b.textContent === "Conservar")!
    .click();
  document
    .querySelector("tbody tr")!
    .dispatchEvent(
      new MouseEvent("contextmenu", { bubbles: true, cancelable: true }),
    );
  menuButton("Quitar del listado").click();
  await vi.waitFor(() =>
    expect(api.invoke).toHaveBeenCalledWith("remove_download", {
      id: sample.id,
      deleteFiles: false,
    }),
  );
  await manager.addLinks("dos enlaces");
  expect(api.invoke).toHaveBeenCalledWith("add_download", {
    uri: "ed2k://test",
    name: "Archivo",
    folder: "C:\\Downloads",
  });
  expect(api.invoke).toHaveBeenCalledWith("add_download", {
    uri: "magnet:test",
    name: "Torrent",
    folder: "C:\\Downloads",
  });
  expect(
    api.invoke.mock.calls.filter(([c]) => c === "choose_download_folder"),
  ).toHaveLength(1);
  await manager.addLinks("otros enlaces");
  expect(
    api.invoke.mock.calls.filter(([c]) => c === "choose_download_folder"),
  ).toHaveLength(1);
  rows = [{ ...sample, id: "ed2k:second:123" }];
  manager.show();
  await vi.waitFor(() =>
    expect(document.querySelector("tbody")!.textContent).toContain(
      "Mi archivo.pdf",
    ),
  );
  document
    .querySelector("tbody tr")!
    .dispatchEvent(
      new MouseEvent("contextmenu", { bubbles: true, cancelable: true }),
    );
  menuButton("Eliminar también").click();
  Array.from(confirmation.querySelectorAll("button"))
    .find((b) => b.textContent === "Eliminar archivos")!
    .click();
  await vi.waitFor(() =>
    expect(api.invoke).toHaveBeenCalledWith("remove_download", {
      id: "ed2k:second:123",
      deleteFiles: true,
    }),
  );
  vi.restoreAllMocks();
});

it("imports torrent batches with one first-download folder request, preserves the query and continues after invalid metadata", async () => {
  vi.spyOn(window, "setInterval").mockReturnValue(0);
  document.body.innerHTML =
    '<nav><button id="nav-search"></button></nav><div class="workspace"><main id="search-view"><form id="search-form"><textarea id="query">my search</textarea><button id="search-button"></button></form></main></div>';
  api.invoke.mockClear();
  let destination = "";
  api.invoke.mockImplementation(
    async (command: string, args?: Record<string, unknown>) => {
      if (command === "get_settings")
        return { ...defaults, download_folder: destination };
      if (command === "choose_download_folder") return "C:/Downloads";
      if (command === "set_download_folder") {
        destination = args!.folder as string;
        return { ...defaults, download_folder: destination };
      }
      if (command === "list_downloads" || command === "take_download_links")
        return [];
      if (
        command === "add_torrent_file" &&
        String(args!.path).includes("broken")
      )
        throw "Archivo .torrent inválido";
      return "hash";
    },
  );
  const notify = vi.fn();
  const manager = setupDownloads(notify);
  await manager.addTorrentFiles([
    "C:/a.torrent",
    "C:/a.torrent",
    "C:/broken.torrent",
    "C:/image.jpg",
    "C:/b.TORRENT",
  ]);
  expect(
    api.invoke.mock.calls.filter(([c]) => c === "choose_download_folder"),
  ).toHaveLength(1);
  expect(
    api.invoke.mock.calls.filter(([c]) => c === "add_torrent_file"),
  ).toHaveLength(3);
  expect(api.invoke).toHaveBeenCalledWith("add_torrent_file", {
    path: "C:/b.TORRENT",
    folder: "C:/Downloads",
  });
  expect(document.querySelector<HTMLTextAreaElement>("#query")!.value).toBe(
    "my search",
  );
  expect(document.querySelector<HTMLElement>("#downloads-view")!.hidden).toBe(
    false,
  );
  expect(notify).toHaveBeenCalledWith(
    expect.stringContaining("broken.torrent"),
  );
  await manager.addTorrentFiles(["C:/next.torrent"]);
  expect(
    api.invoke.mock.calls.filter(([c]) => c === "choose_download_folder"),
  ).toHaveLength(1);
  const count = api.invoke.mock.calls.filter(
    ([c]) => c === "add_torrent_file",
  ).length;
  await manager.addTorrentFiles(["C:/photo.jpg"]);
  await manager.addTorrentFiles(
    Array.from({ length: 101 }, (_, i) => `C:/${i}.torrent`),
  );
  expect(
    api.invoke.mock.calls.filter(([c]) => c === "add_torrent_file"),
  ).toHaveLength(count);
  vi.restoreAllMocks();
});

it("does not queue a torrent when the destination chooser is cancelled", async () => {
  vi.spyOn(window, "setInterval").mockReturnValue(0);
  document.body.innerHTML =
    '<nav><button id="nav-search"></button></nav><div class="workspace"><main id="search-view"><form id="search-form"><textarea id="query"></textarea><button id="search-button"></button></form></main></div>';
  api.invoke.mockClear();
  api.invoke.mockImplementation(async (command: string) => {
    if (command === "get_settings") return { ...defaults, download_folder: "" };
    if (command === "choose_download_folder") return null;
    return [];
  });
  const manager = setupDownloads(vi.fn());
  await manager.addTorrentFiles(["C:/a.torrent"]);
  expect(api.invoke.mock.calls.some(([c]) => c === "add_torrent_file")).toBe(
    false,
  );
  expect(
    document.querySelector<HTMLButtonElement>("#search-button")!.disabled,
  ).toBe(false);
  vi.restoreAllMocks();
});

it("imports mixed link lists and torrents with one saved destination and labels Instagram transfers", async () => {
  vi.spyOn(window, "setInterval").mockReturnValue(0);
  document.body.innerHTML =
    '<nav><button id="nav-search"></button></nav><div class="workspace"><main id="search-view"><form id="search-form"><textarea id="query"></textarea><button id="search-button"></button></form></main></div>';
  api.invoke.mockReset();
  const mixed = [
    { uri: "https://www.youtube.com/watch?v=abcdefgh_-1", name: "YouTube" },
    { uri: "https://www.instagram.com/p/IGdemo_-123/", name: "Instagram" },
    { uri: "magnet:?xt=urn:btih:" + "a".repeat(40), name: "Torrent" },
    {
      uri: "ed2k://|file|sample.bin|123|" + "b".repeat(32) + "|/",
      name: "sample.bin",
    },
  ];
  const text = mixed.map((l) => l.uri).join("\n");
  api.invoke.mockImplementation(async (command: string) => {
    if (command === "get_settings")
      return { ...defaults, download_folder: "C:/Downloads/magnetron" };
    if (command === "read_download_link_file") return text;
    if (command === "parse_download_links") return mixed;
    if (command === "list_downloads")
      return [
        {
          id: "instagram:IGdemo_-123",
          name: "Reel.mp4",
          folder: "C:/Downloads/magnetron",
          state: "queued",
          total_bytes: 0,
          completed_bytes: 0,
          download_speed: 0,
          upload_speed: 0,
          error: null,
        },
      ];
    if (command === "take_download_links") return [];
    return "added";
  });
  const manager = setupDownloads(vi.fn());
  await manager.addFiles(["C:/mixed.txt", "C:/local.torrent"]);
  for (const link of mixed)
    expect(api.invoke).toHaveBeenCalledWith("add_download", {
      ...link,
      folder: "C:/Downloads/magnetron",
    });
  expect(api.invoke).toHaveBeenCalledWith("add_torrent_file", {
    path: "C:/local.torrent",
    folder: "C:/Downloads/magnetron",
  });
  expect(
    api.invoke.mock.calls.some(([cmd]) => cmd === "choose_download_folder"),
  ).toBe(false);
  await vi.waitFor(() =>
    expect(document.querySelector("tbody")!.textContent).toContain("Instagram"),
  );
  expect(document.querySelector("tbody")!.textContent).toContain("En cola");
  vi.restoreAllMocks();
});

it("bulk actions respect eligible states and confirmed deletion keeps new or failed rows", async () => {
  vi.spyOn(window, "setInterval").mockReturnValue(0);
  document.body.innerHTML =
    '<nav><button id="nav-search"></button></nav><div class="workspace"><main id="search-view"><form id="search-form"><textarea id="query"></textarea><button id="search-button"></button></form></main></div>';
  api.invoke.mockClear();
  const sample = (id: string, state: string): Download => ({
    id,
    state,
    name: "File " + id,
    folder: "C:/Downloads",
    completed_bytes: 0,
    total_bytes: 100,
    download_speed: 0,
    upload_speed: 0,
    error: state === "error" ? "Server unavailable" : null,
  });
  let items = [
    sample("error-1", "error"),
    sample("paused-2", "paused"),
    sample("done-3", "completed"),
    sample("active-4", "downloading"),
  ];
  api.invoke.mockImplementation(
    async (command: string, args?: Record<string, unknown>) => {
      if (command === "list_downloads") return items.map((d) => ({ ...d }));
      if (command === "take_download_links") return [];
      if (command === "remove_download") {
        if (args!.id === "error-1") throw new Error("Locked file");
        items = items.filter((d) => d.id !== args!.id);
      }
    },
  );
  const notify = vi.fn();
  const manager = setupDownloads(notify);
  manager.show();
  await vi.waitFor(() =>
    expect(document.querySelectorAll("#downloads-list tr")).toHaveLength(4),
  );
  const all = document.querySelector<HTMLInputElement>(
    "#downloads-select-all",
  )!;
  all.click();
  expect(document.querySelector<HTMLElement>("#downloads-bulk")!.hidden).toBe(
    false,
  );
  document.querySelector<HTMLButtonElement>("#downloads-bulk-resume")!.click();
  await vi.waitFor(() =>
    expect(
      api.invoke.mock.calls.filter(([c]) => c === "download_action"),
    ).toHaveLength(2),
  );
  expect(api.invoke).toHaveBeenCalledWith("download_action", {
    id: "error-1",
    action: "resume",
  });
  expect(api.invoke).toHaveBeenCalledWith("download_action", {
    id: "paused-2",
    action: "resume",
  });
  await vi.waitFor(() =>
    expect(
      document.querySelector<HTMLButtonElement>("#downloads-bulk-pause")!
        .disabled,
    ).toBe(false),
  );
  document.querySelector<HTMLButtonElement>("#downloads-bulk-pause")!.click();
  await vi.waitFor(() =>
    expect(api.invoke).toHaveBeenCalledWith("download_action", {
      id: "active-4",
      action: "pause",
    }),
  );
  await vi.waitFor(() =>
    expect(
      document.querySelector<HTMLButtonElement>("#downloads-bulk-cancel")!
        .disabled,
    ).toBe(false),
  );
  document.querySelector<HTMLButtonElement>("#downloads-bulk-cancel")!.click();
  await vi.waitFor(() =>
    expect(
      api.invoke.mock.calls.filter(
        ([c, a]) => c === "download_action" && a?.action === "cancel",
      ),
    ).toHaveLength(3),
  );
  await vi.waitFor(() =>
    expect(
      document.querySelector<HTMLButtonElement>("#downloads-bulk-delete")!
        .disabled,
    ).toBe(false),
  );
  document.querySelector<HTMLButtonElement>("#downloads-bulk-delete")!.click();
  const confirmation = document.querySelector<HTMLElement>(
    ".download-delete-confirmation",
  )!;
  expect(confirmation.hidden).toBe(false);
  expect(
    api.invoke.mock.calls.filter(([c]) => c === "remove_download"),
  ).toHaveLength(0);
  Array.from(confirmation.querySelectorAll("button"))
    .find((b) => b.textContent === "Conservar")!
    .click();
  expect(confirmation.hidden).toBe(true);
  document.querySelector<HTMLButtonElement>("#downloads-bulk-delete")!.click();
  items.push(sample("new-5", "completed"));
  manager.show();
  await vi.waitFor(() =>
    expect(document.querySelectorAll("#downloads-list tr")).toHaveLength(5),
  );
  Array.from(confirmation.querySelectorAll("button"))
    .find((b) => b.textContent === "Eliminar archivos")!
    .click();
  await vi.waitFor(() =>
    expect(
      api.invoke.mock.calls.filter(([c]) => c === "remove_download"),
    ).toHaveLength(4),
  );
  for (const id of ["error-1", "paused-2", "done-3", "active-4"])
    expect(api.invoke).toHaveBeenCalledWith("remove_download", {
      id,
      deleteFiles: true,
    });
  expect(api.invoke).not.toHaveBeenCalledWith("remove_download", {
    id: "new-5",
    deleteFiles: true,
  });
  await vi.waitFor(() =>
    expect(document.querySelectorAll("#downloads-list tr")).toHaveLength(2),
  );
  expect(document.querySelector("#downloads-selected-count")!.textContent).toBe(
    "1",
  );
  expect(notify).toHaveBeenCalledWith(
    "Algunas descargas no se pudieron procesar. Revisa las seleccionadas.",
  );
  document.querySelector<HTMLButtonElement>("#downloads-bulk-clear")!.click();
  expect(document.querySelector<HTMLElement>("#downloads-bulk")!.hidden).toBe(
    true,
  );
  vi.restoreAllMocks();
});

it("bulk list removal preserves files and applies only to checked rows", async () => {
  vi.spyOn(window, "setInterval").mockReturnValue(0);
  document.body.innerHTML =
    '<nav><button id="nav-search"></button></nav><div class="workspace"><main id="search-view"><form id="search-form"><textarea id="query"></textarea><button id="search-button"></button></form></main></div>';
  api.invoke.mockClear();
  let items: Download[] = ["first", "second"].map((id) => ({
    id,
    name: id,
    folder: "C:/Downloads",
    state: id === "first" ? "downloading" : "queued",
    completed_bytes: 1,
    total_bytes: 1,
    download_speed: 0,
    upload_speed: 0,
    error: null,
  }));
  api.invoke.mockImplementation(
    async (command: string, args?: Record<string, unknown>) => {
      if (command === "list_downloads") return items;
      if (command === "take_download_links") return [];
      if (command === "remove_download")
        items = items.filter((d) => d.id !== args!.id);
    },
  );
  const manager = setupDownloads(vi.fn());
  manager.show();
  await vi.waitFor(() =>
    expect(document.querySelectorAll("#downloads-list tr")).toHaveLength(2),
  );
  document.querySelector<HTMLInputElement>("#downloads-select-all")!.click();
  document.querySelector<HTMLButtonElement>("#downloads-bulk-cancel")!.click();
  await vi.waitFor(() =>
    expect(
      api.invoke.mock.calls.filter(
        ([command]) => command === "download_action",
      ),
    ).toHaveLength(2),
  );
  expect(
    api.invoke.mock.calls
      .filter(([command]) => command === "download_action")
      .map(([, args]) => args!.id),
  ).toEqual(["second", "first"]);
  await vi.waitFor(() =>
    expect(
      document.querySelector<HTMLInputElement>("#downloads-select-all")!
        .disabled,
    ).toBe(false),
  );
  document.querySelector<HTMLInputElement>("#downloads-select-all")!.click();
  document
    .querySelector<HTMLInputElement>('#downloads-list input[type="checkbox"]')!
    .click();
  expect(
    document.querySelector<HTMLInputElement>("#downloads-select-all")!
      .indeterminate,
  ).toBe(true);
  document.querySelector<HTMLButtonElement>("#downloads-bulk-remove")!.click();
  await vi.waitFor(() =>
    expect(api.invoke).toHaveBeenCalledWith("remove_download", {
      id: "first",
      deleteFiles: false,
    }),
  );
  expect(api.invoke).not.toHaveBeenCalledWith("remove_download", {
    id: "second",
    deleteFiles: false,
  });
  await vi.waitFor(() =>
    expect(document.querySelectorAll("#downloads-list tr")).toHaveLength(1),
  );
  expect(document.querySelector("#downloads-list")!.textContent).toContain(
    "second",
  );
  vi.restoreAllMocks();
});
