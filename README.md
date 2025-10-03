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

Avoid using things like next/link because next framework-related components are not supported in WXT.

> Do the layout component animation in the component itself. That way, you could have different animation for different kinds of layout, rather than restricting all layouts to have the same mounting and unmounting animation.
You only need to write the source page mounting and unmounting animation in the extension.


# Documentation

### The Flow:
Early: prepareAIData('wikipedia') → Starts AI generation
Later: 
mount('wikipedia')
 → Mounts instantly with current AI data
Continuous: Layout updates as AI generates more data

```
HTMLData → AISessionComponent → useObject() → AI API
                ↓
         BackgroundAIProvider (manages sessions)
                ↓
         MainLayout (subscribes to updates)
                ↓
         WikipediaLayout (receives progressive AI data)
```

```
// 1. EARLY - Start AI generation (maybe when page loads)
layoutManager.prepareAIData('wikipedia');
// → BackgroundAIProvider starts an AISessionComponent
// → AISessionComponent begins useObject() call
// → AI starts generating data in background

// 2. USER ACTION - User clicks to mount layout
await layoutManager.mount('wikipedia');
// → Creates MainLayout with layoutId='wikipedia'
// → MainLayout subscribes to existing AI session
// → Layout appears INSTANTLY with whatever AI data exists
// → Layout continues updating as AI generates more data
```


```
const { object: layoutObject, submit } = useObject({
    api: "http://localhost:4000/api/layout/generate",
    // schema,
    schema: wikipediaPageSchema,
    onFinish: (result) => {
      logger.debug(`[${layoutId}] useObject finished:`, result);
      logger.debug(`[${layoutId}] useObject Object:`, layoutObject);
    },
    onError: (error) => {
      logger.error(`[${layoutId}] useObject error:`, error);
    },
  });
```
When I use `const { object: layoutObject, submit, isLoading, error } = useObject({`,
the `object` does not get valid stream data. It is showing as `undefined`.
