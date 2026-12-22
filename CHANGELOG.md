# Release Notes

## 3.0.0 (unreleased)

- Requires PHP 8.2+, Laravel 12 or 13, Nova 5 and stepanenko3/nova-filemanager 8 (Nova 5).
- Fixed: toolbar icons were blank on Nova 5 (Heroicons v2 names, laravel-nova-ui `Icon`); the full screen button had no icon.
- Fixed: the "italic" button never showed with the default config (the component called it "italicize"; both names work now).
- Fixed: the toolbar now follows the order of the `toolbar` config, as documented.
- Fixed: the preview read the editor before it was mounted; it now follows the field value.
- Fixed: PHP 8.4 deprecation (implicitly nullable `$resolveCallback`); typed the public methods.
- The field's CSS is now a separate file registered with `Nova::style()`.
- Build: Vite 8 instead of Laravel Mix; markdown-it 15, CodeMirror 5.65.
- Tests: PHPUnit (field and provider, on a Nova stub), a JSDOM test of the built field, CI.
- The Nova Composer repository is now `https://nova.laravel.com`.
