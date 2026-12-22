import vue from "@vitejs/plugin-vue";
import { resolve } from "path";
import { defineConfig } from "vite";

// Nova 5 provides Vue and its own helpers as globals (as in laravel/nova-devtool).
const globals = {
    vue: "Vue",
    "laravel-nova": "LaravelNova",
    "laravel-nova-ui": "LaravelNovaUi",
};

export default defineConfig({
    plugins: [vue()],

    define: {
        "process.env.NODE_ENV": JSON.stringify("production"),
    },

    resolve: {
        alias: {
            // The file browser of stepanenko3/nova-filemanager (a Composer dependency): run `composer install` first.
            "nova-file-manager": resolve(import.meta.dirname, "vendor/stepanenko3/nova-filemanager/dist/js/package.js"),
        },
    },

    build: {
        outDir: resolve(import.meta.dirname, "dist"),
        emptyOutDir: true,
        target: "es2022",
        minify: true,
        cssCodeSplit: false,
        lib: {
            entry: resolve(import.meta.dirname, "resources/js/field.js"),
            name: "NovaMarkdown",
            formats: ["umd"],
            fileName: () => "js/field.js",
            cssFileName: "css/field",
        },
        rolldownOptions: {
            external: Object.keys(globals),
            output: { globals },
        },
    },
});
