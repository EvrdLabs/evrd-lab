# Orbit: projektet, detyrat dhe dokumentet e EVRD Lab

Këtu ruhet gjithçka që duhet për të përdorur [Orbit](https://orbit.so) (open-source, nga coolLabs) si vendin ku menaxhojmë projektet e klientëve, fazat, detyrat, idetë dhe dokumentet e kompanisë.

Kjo dosje **nuk** ndikon te faqja: Astro ndërton vetëm `src/` dhe `public/`.

## Çfarë ka këtu

| Dosja | Çfarë është | Për kë |
|---|---|---|
| [`starter-docs/`](starter-docs/) | Dokumentet e para për Orbit: si punojmë, fazat e projektit, checklist-i i lansimit, standardet e kodit, serverat, shabllonet për klientët. Në anglisht | Të dy ne: lexojini dhe ndryshoni çfarë nuk ju pëlqen |
| [`deploy/INSTALIMI.md`](deploy/INSTALIMI.md) | Udhëzuesi hap pas hapi për instalimin e Orbit në serverin tonë | Kush e instalon në server |
| [`local/`](local/) | Orbit në Docker në një kompjuter (https://localhost), derisa të jetë gati serveri | Për provë / punë lokale |

## Gjendja tani

- [x] Orbit **0.5.1** punon lokalisht te kompjuteri i Rizës (`local/`)
- [x] Llogaria root (super admin) është krijuar
- [x] Orbit është lidhur me Claude Code (MCP)
- [ ] Instalimi në server: [`deploy/INSTALIMI.md`](deploy/INSTALIMI.md)
- [ ] Kalimi i të dhënave nga lokali në server (backup → restore, me **të njëjtin** `ORBIT_APP_KEY`)
- [ ] Ftesa e kolegut si **Member**
- [ ] Krijimi i projekteve (💡 Ideas, 🏢 Internal, 🔧 Maintenance), etiketave dhe dokumenteve nga `starter-docs/`

## Rolet

| Roli | Në Orbit | Kush |
|---|---|---|
| Super admin | Root user + Owner i workspace-it | Riza |
| Developer | Member | Kolegu |

## Sekretet

**Asnjë sekret nuk shkon në Git.** `ORBIT_APP_KEY`, fjalëkalimet dhe certifikatat lokale ruhen vetëm në password manager. `.gitignore` i përjashton `orbit/local/.env` dhe `*.crt`.
