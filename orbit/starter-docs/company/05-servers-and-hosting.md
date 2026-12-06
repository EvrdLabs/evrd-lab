# Servers & hosting

Where everything runs. **No passwords on this page.** Write where to find each password in the password manager instead.

Update this page every time something is added, moved or cancelled.

## Our servers

| Name | Provider | IP / host | What runs on it | Monthly cost | Password manager entry |
|---|---|---|---|---|---|
| Orbit server | [Hetzner] | [IP] | Orbit | [€] | [Folder / entry name] |
| [Name] | | | | | |

## Client websites

| Client | Live URL | Staging URL | Hosting | Domain registrar | Domain renews on | Who pays hosting | Backups |
|---|---|---|---|---|---|---|---|
| [Client] | [https://...] | [https://...] | [Provider] | [Registrar] | [Date] | [Us / client] | [Where / how often] |

> Add each domain's renewal date to Orbit as a task with a due date one month before, so no domain expires by accident.

## Accounts we use

| Service | What for | Who owns the account | Password manager entry |
|---|---|---|---|
| GitHub | Code | [Name] | [Entry] |
| [Hetzner] | Servers | [Name] | [Entry] |
| [Registrar] | Our domains | [Name] | [Entry] |
| [Email provider] | Company email | [Name] | [Entry] |

## Orbit itself

- **URL:** [https://tasks.yourcompany.com]
- **Server:** [Name from the table above]
- **Version:** [e.g. 0.4.1]
- **Backups:** [daily / where they are stored]
- **ORBIT_APP_KEY** is stored in: [password manager entry]. **Without it, backups cannot be restored.**
- **How to update:** take a backup → change the image tag → restart → check it works. Keep the old tag written here in case you need to go back.

## Monthly check (Owner)

- [ ] Backups exist and the newest one is from today or yesterday
- [ ] Servers updated (`apt upgrade` or provider updates)
- [ ] Domains renewing in the next 60 days?
- [ ] Disk space under 80%?
