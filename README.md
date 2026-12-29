# ipadshortcuts

iPad hardware keyboard shortcuts you can search and practice.

**Use it: https://ipadshortcuts.github.io**

- Search by action (`screenshot`) or by key (`cmd shift 4`)
- Every section links to the Apple support page it came from
- Practice mode shows an action and checks the keys you press
- Missed shortcuts are listed at the end so you can repeat them
- Control can stand in for Command on other keyboards

## Sources

Read in December 2026. Check the page for your iPadOS version.

- [Learn iPad keyboard shortcuts](https://support.apple.com/102393)
- [Control iPad with an external keyboard](https://support.apple.com/en-cn/guide/ipad/ipad5f765d6f/ipados)
- [Keyboard shortcuts for Pages on iPad](https://support.apple.com/guide/pages-ipad/tan3b1ff7f35/ipados) (a selection)

## Limits

A web page never sees some combinations, such as anything with Globe, Command-Tab or Command-Space.
Practice mode shows those as reveal only and lets you mark yourself. Practice has been tested in desktop Chromium, not on an iPad.

## Develop

```sh
npm test        # needs Node 20 or later
npm start       # http://localhost:8000
```

To add a shortcut, edit `core.js` and include an Apple support page as the source.

## License

MIT. Independent project, not affiliated with Apple.
