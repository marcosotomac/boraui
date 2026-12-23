# Checklist

Check in the running app. Report anything you could not check.

## States
- [ ] Loading, empty, error and long content all look intentional
- [ ] A failed request says what happened and offers a way forward
- [ ] Nothing jumps when a state changes

## Keyboard and screen readers
- [ ] The whole task works with the keyboard, and focus is always visible
- [ ] Focus lands somewhere sensible when the focused element disappears
- [ ] Icon-only buttons have an accessible name
- [ ] Changes that matter are announced; timers and streamed tokens are not

## Layout
- [ ] No horizontal scroll at 320 px
- [ ] Light and dark both work: text at 4.5:1, focus rings at 3:1
- [ ] Calm with `prefers-reduced-motion`

## Agents
- [ ] Every status comes from real data
- [ ] No secrets in tool input or output
- [ ] Approvals are enforced on the server, not only by the card
