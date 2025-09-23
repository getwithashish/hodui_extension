# WXT + React

> Caution: When running dev or building, the resulting artifact might be of the user root.
> When opening it in the browser, it might show permission error (especially in firefox).
> If so, make sure that the browser has right permissions or `chown` the artifacts to a user permissible by the browser.

Follow this guide to use shadcn with WXT: [Guide](https://github.com/wxt-dev/examples/tree/main/examples/react-shadcn)

To add components using shadcn cli, you need to vite.config.ts, just to inform shadcn cli which framework this project uses.

Added theme support in vite using: [Theme in Vite](https://ui.shadcn.com/docs/dark-mode/vite)
Used a button from shadcn instead.

Have a look at this when UI styling issue comes: [Blog](https://aabidk.dev/blog/building-modern-cross-browser-web-extensions-content-scripts-and-ui/)

For bumping versions:
`npm version patch`
`npm version minor`
`npm version major`

OpenTelemetry would be used along with `consola` logging. So, skipping the inclusion of detailed structured data in logs.

Set `NODE_ENV` as `production` on production environment

## TODO

- Make i18n compatible
- Map codes from backend to translation messages
