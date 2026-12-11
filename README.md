# limit-band

A Claude Code mod that shows your remaining usage limits above the prompt box,
as segmented bars: the 5-hour window and the weekly window, with the percent used,
the percent left and when each window resets. Bars turn yellow past 70% and red
past 90%. Labels are in Kazakh. It needs a Claude subscription (Pro/Max); with an
API key there are no limit figures to show. Bars appear after the first reply.

## Install

At the prompt of a terminal session:

```
/plugin install limit-band --marketplace amirlanmajkenov1/claude-limit-band
```

Answer `y` to add the marketplace, then pick the user scope.

From a shell:

```
claude plugin install limit-band --marketplace amirlanmajkenov1/claude-limit-band
```

In the desktop app: click + next to the prompt box, then Plugins, Add marketplace
with `amirlanmajkenov1/claude-limit-band`, then Add plugin.

A private repository installs only where the machine has a git credential for
github.com (an SSH key, or `gh auth login` then `gh auth setup-git`).
