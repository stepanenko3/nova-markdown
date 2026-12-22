// Loads the built field (dist/js/field.js) with real Vue 3, CodeMirror and the file browser of
// nova-filemanager, mounts the form and detail fields and fails on any Vue warning or error, or on
// an icon name Heroicons v2 does not have. Nova's own mixins and components are small stand-ins.
// Run: composer install && npm run build && npm test
const { JSDOM } = require("jsdom");
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const assert = require("assert");

const dom = new JSDOM('<!doctype html><head></head><div id="app"></div>', {
    url: "https://nova.test/nova/resources/posts/1/edit",
    pretendToBeVisual: true,
    runScripts: "outside-only",
});
const win = dom.window;
global.window = win;
for (const key of ["document", "navigator", "Element", "SVGElement", "HTMLElement", "Node"]) global[key] = win[key];
global.requestAnimationFrame = win.requestAnimationFrame.bind(win);
global.cancelAnimationFrame = win.cancelAnimationFrame.bind(win);
// CodeMirror measures text; JSDOM has no layout.
win.Range.prototype.getClientRects = () => ({ length: 0, item: () => null, [Symbol.iterator]: [][Symbol.iterator] });
win.Range.prototype.getBoundingClientRect = () => ({ top: 0, left: 0, right: 0, bottom: 0, width: 0, height: 0 });
win.document.body.createTextRange = undefined;
const Vue = require("vue/dist/vue.cjs.js");

const heroicons = require("@heroicons/vue/24/outline");
const iconProblems = [];
const iconsSeen = new Set();
const LaravelNovaUi = {
    Icon: {
        props: { name: { default: "ellipsis-horizontal" }, type: { default: "outline" } },
        setup(props) {
            const component = props.name.replace(/(^|-)([a-z0-9])/g, (_, __, c) => c.toUpperCase()) + "Icon";
            if (!heroicons[component]) iconProblems.push(`unknown Heroicons v2 icon "${props.name}"`);
            iconsSeen.add(props.name);
            return () => Vue.h("svg", { "data-icon": props.name });
        },
    },
};
// Stand-ins for the two Nova mixins the form field uses.
const LaravelNova = {
    HandlesValidationErrors: { props: ["errors"], computed: { errorClasses: () => [] } },
    DependentFormField: {
        props: ["field", "resourceName", "resourceId", "showHelpText"],
        data: () => ({ value: "" }),
        computed: {
            currentField() { return this.field; },
            currentlyIsReadonly() { return this.field.readonly === true; },
        },
    },
};

const requests = [];
const fetch = async (url) => {
    requests.push(String(url));
    const data = String(url).includes("/disks/available") ? ["public"]
        : { path: "/", disk: "public", breadcrumbs: [], folders: [], files: [{ id: "1", name: "cat.png", path: "cat.png", disk: "public", url: "/storage/cat.png", size: "1 KB", type: "image", exists: true, meta: {} }],
            pagination: { current_page: 1, last_page: 1, links: [] } };
    const response = { ok: true, status: 200, json: async () => data };
    response.clone = () => response;
    return response;
};
const callbacks = [];
const Nova = { booting: (cb) => callbacks.push(cb), error() {}, success() {}, config: () => null, $on() {}, $off() {} };
Object.assign(win, { Vue, LaravelNova, LaravelNovaUi, Nova, fetch });
vm.runInContext(fs.readFileSync(path.join(__dirname, "../../dist/js/field.js"), "utf8"), dom.getInternalVMContext());
global.Nova = Nova;

const field = {
    attribute: "body", name: "Body", value: "# Title\n\nSome **bold** text <script>window.pwned = 1</script>",
    preset: "default", toolbar: ["code", "h1", "bold", "italic", "link", "image", "fileManager", "table"], statusbar: ["lines", "words"], shouldShow: true,
};

const settle = async () => { for (let i = 0; i < 10; i++) { await new Promise((r) => setTimeout(r, 0)); await Vue.nextTick(); } };

async function mount(componentName, props) {
    const problems = [];
    const host = win.document.createElement("div");
    win.document.body.appendChild(host);
    const app = Vue.createApp({ render: () => Vue.h(Vue.resolveComponent(componentName), props) });
    callbacks.forEach((cb) => cb(app, {}));
    app.component("DefaultField", { props: ["field", "errors", "fullWidthContent", "showHelpText"], template: "<div class='default-field'><slot name='field' /></div>" });
    app.component("PanelItem", { props: ["index", "field"], template: "<div class='panel-item'><slot name='value' /></div>" });
    app.component("Excerpt", { props: ["content", "shouldShow"], template: "<div class='excerpt' v-html='content'></div>" });
    app.component("Heading", { template: "<h1><slot /></h1>" });
    app.component("Loader", { template: "<span></span>" });
    app.directive("tooltip", {});
    app.config.globalProperties.__ = (s, replace = {}) => Object.entries(replace).reduce((t, [k, v]) => t.replace(":" + k, v), s);
    app.config.warnHandler = (msg) => problems.push(msg);
    app.config.errorHandler = (err) => problems.push(String(err && err.stack));
    app.mount(host);
    await settle();
    return { host, problems };
}

(async () => {
    const form = await mount("form-nova-markdown", { field, errors: { has: () => false }, resourceName: "posts", resourceId: 1, showHelpText: true });
    assert.ok(form.host.querySelector(".CodeMirror"), "CodeMirror editor created");
    assert.match(form.host.textContent, /Title/, "editor shows the value");
    assert.deepStrictEqual([...new Set(iconProblems)], [], "icons");
    for (const icon of ["link", "photo", "folder", "code-bracket", "arrows-pointing-out"]) assert.ok(iconsSeen.has(icon), `${icon} icon rendered: ${[...iconsSeen]}`);
    // Toolbar: "bold" wraps the selection, the preview renders the current value.
    const cm = form.host.querySelector(".CodeMirror").CodeMirror;
    cm.setValue("hello");
    cm.setSelection({ line: 0, ch: 0 }, { line: 0, ch: 5 });
    const buttons = [...form.host.querySelectorAll("button")];
    assert.ok(buttons.some((b) => b.textContent.trim() === "i"), "italic button (config name \"italic\")");
    // toolbar buttons follow the config order
    const toolbarLabels = [...form.host.querySelectorAll("button.border-r")].map((b) => b.textContent.trim() || b.querySelector("[data-icon]")?.dataset.icon).filter(Boolean);
    assert.deepStrictEqual(toolbarLabels, ["code-bracket", "h1", "b", "i", "link", "photo", "folder", "t"], "toolbar order follows the config");
    buttons.find((b) => b.textContent.trim() === "b").click();
    await settle();
    assert.strictEqual(cm.getValue(), "**hello**", "bold");
    // The file manager button opens nova-filemanager's browser (with its own Pinia store).
    buttons.find((b) => b.querySelector('[data-icon="folder"]')).click();
    await settle();
    assert.ok(requests.some((u) => u.startsWith("/nova-vendor/nova-file-manager?")), "file browser lists files: " + requests);
    assert.match(win.document.body.textContent, /cat\.png/, "file browser shows files");
    // (toolbar actions only work in write mode)
    buttons.find((b) => b.textContent.trim() === "Preview").click();
    await settle();
    assert.match(form.host.querySelector(".markdown").innerHTML, /<strong>hello<\/strong>/, "preview");

    assert.deepStrictEqual([...new Set(iconProblems)], [], "icons (file browser)");
    assert.deepStrictEqual(form.problems, [], "form field: no Vue warnings or errors:\n" + form.problems.join("\n"));

    const detail = await mount("detail-nova-markdown", { field, index: 0, resourceName: "posts" });
    assert.match(detail.host.querySelector(".excerpt").innerHTML, /<h1>Title<\/h1>/);
    assert.match(detail.host.querySelector(".excerpt").innerHTML, /<strong>bold<\/strong>/);
    assert.deepStrictEqual(detail.problems, [], "detail field: no Vue warnings or errors:\n" + detail.problems.join("\n"));

    console.log(`ok - form field (CodeMirror, ${iconsSeen.size} icons) and detail field render`);
    process.exit(0);
})().catch((e) => { console.error(e); process.exit(1); });
