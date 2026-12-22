# Hearth & Horde · Wanderer 0.26.0

Choose a male or female Wanderer. Take the brass key, free Marta, collect 20 wood and 8 stone, then sound the horn. After restoring the Inn, follow the gold diamond through Birch Camp, Wolf Den and Old Watch. Defeat the guards, then stand by each chest. Finds survive defeat. Return home to choose a weapon. The Blacksmith restores the second kit.

Permanent hero growth carries across professions. Red sparks increase health and gold sparks increase primary attack damage. Fractions accumulate immediately. Hero level, class mastery and temporary expedition gifts are separate. Check your Pack or the post-trip report to see the difference. The compass shows the local threat level beside exploration coverage.

## Build and checks

Run `npm start` to serve the source game. Run `python bundle.py` for the single-file campaign and practice build. Generated HTML stays out of Git.

Run `node test_progression.mjs` and `python test_restoration.py` for the growth and campaign simulations. The latter builds the HTML and exercises the game using a mock canvas. For touch layout tests install Python Playwright and Chromium, then run `python test_layout.py`. Set CHROMIUM to override the executable. Guardian state tests deliberately control damage and health and do not establish real-world difficulty.


Open Settings to adjust Effects, Music and Ambience independently. Set any slider to zero to mute it. Audio starts on player input and pauses when the tab is hidden.

The gold meter beneath your hero tracks gathering, chest opening, rescues, the altar and the return horn. Stay close to finish an interaction. Moving interrupts the horn. Harvesting shows progress across all strikes.

Combat now uses painted projectiles, sword trails and elemental impacts. Set Quality to Low to limit simultaneous effects.

## Start playing

Extract the project, open its folder in VS Code and open Terminal → New Terminal. Use Node 16 or newer and run `npm start`. The server uses the bundled QR utility and needs no package installation. Open http://localhost:5173. Stop with Ctrl+C.

For phone play, open http://localhost:5173/phone on your PC. Scan the QR code for the active Wi-Fi or Ethernet adapter. Use the same home network on both devices. Keep the terminal running. It logs incoming game requests. If Safari cannot connect, verify that Windows allows Node.js on the private home network and check for guest Wi-Fi or VPN isolation. On iPhone use Safari → Share → Add to Home Screen. For offline installation on a phone serve the contents of www over HTTPS. A plain HTTP LAN address is for online testing. On localhost or HTTPS load once, wait for the worker to install, then reload and test in airplane mode. Increment the cache version in www/sw.js with every release and update its file list whenever you add assets.

Storage is local to each browser and origin. The standalone HTML and the server version have independent saves. Private browsing or clearing site data can remove progress. Starting over replaces your save once you select a hero.

## Ritual of Restoration

The campaign starts with Marta and the Inn. In each of the three playable realms, rescue stranded villagers where available, close all three portals, then return to the central stone circle. Tap the compass to mark the Heart or go home to prepare. At the sapling tap Begin ritual or press E, then confirm. Ordinary portal replays become available after restoration.

Survive six 30-second waves within the golden ring. Pink tears announce enemies. Wave transitions grant healing and experience. The timer pauses for upgrade choices. At the Convergence, the three portal spirits merge into the guardian. Dodge the warning rings. The guardian changes tactics at 70% and 35% health.

| Realm | Guardian | Permanent blessing | Branch |
| --- | --- | --- | --- |
| Forest Valley | Thornbound King | +10% maximum health | Golden oak |
| Gloomfen | Mire Empress | +10% gathering speed | Water blossoms |
| Skeld Pass | Crown of Winter | 5% less incoming damage | Frost crystals |

A failed invasion keeps portal seals. Completing the waves saves a direct guardian retry, including the same hero’s earned upgrades if stronger than the current run. Food, equipment and potions come from the current trip. Saving during combat keeps wave time, monsters and guardian health. Projectiles in flight reset when loading. A first victory banks the chest and unlocks the next available leaf immediately. Return home to grow the matching branch at the Travel gate. Tap the branch to review its blessing. Restored overworld nodes give one additional resource on their final hit. Existing saves retain earned realm access.

## Practice build

Open Hearth-and-Horde-Ritual-Trials.html and choose a ritual. Start the full invasion or skip to the fusion. This build has a separate save key. Choosing a new trial replaces the practice run. Run python3 bundle.py to rebuild both HTML files.

## Districts

Use the carved road signs, swipe horizontally or press the left and right arrow keys. Swipe right from Town Square to reach the Market District at Village. Swipe left to reach the Adventure District at Settlement. Tap Square to return. A small lock means you can tap to see the requirement. The Town Guide also links directly to each property.

| District | Building | Restoration |
| --- | --- | --- |
| Market | Trading Post | 12 wood, 6 stone |
| Market | Fishing Pier | 14 wood, 4 stone |
| Market | Hero’s House | 16 wood, 8 stone |
| Adventure | Beast Keeper | 18 wood, 4 hides |
| Adventure | Adventurers’ Guild | 20 wood, 16 stone |
| Adventure | Runesmith | 15 stone, 2 heartwood |

After restoring a property, tap it to enter its illustrated scene and choose its activity. Older saves retain the services available at their existing town stage. The new map shows at most one rescued villager in the square and two per side district.

## Town stages

Tap the carved Town guide sign at the foot of the central path to check milestones and enter town activities. The square changes at each promotion. A golden outline identifies the selected building.

| Stage | Requirement | Opens |
| --- | --- | --- |
| Ruins | Start | Inn, then Blacksmith and forest portals |
| Hamlet | Rebuild both | Garden, Alchemist and events |
| Village | Restore the Garden and rescue one villager | Trading Post, Fishing, Hero’s House, Wizard Tower, helm and ring recipes |
| Settlement | Restore the tower and seal one portal | Adventurers’ Guild, Beast Keeper and Runesmith |

Events rotate after a contribution and a trip that brings loot, a rescue or a kill. Trade extra materials, catch trout when the float dips, and feed a chosen companion to train it. The trained companion travels alongside class summons. Accept up to three Guild contracts and claim gold after returning. Each equipped item holds one replaceable rune. Display a defeated boss in the Hero’s House and select its lighting.

## Yggdrasil

Tap Travel and choose a leaf. The bottom leaves lead to Forest Valley, Gloomfen and Skeld Pass from left to right. Six upper leaves are sealed for future realms. Tap a locked leaf to see its requirements. Each portal preview shows the terrain, rank, enemies and rewards. Cave and dungeon layouts replace older open arenas. On first loading a converted portal, its local fog, enemies and gathering sites reset. Seals and village inventory persist.

The ruined stall sits to the left of the hero. At Hamlet, restore it for 12 wood, 6 stone and 2 frostmint. Choose a bottle, add each ingredient in order and tap the glowing bubbles in succession. Only successful bottling spends ingredients. Brewing selects that potion. Change your selection at the stall or before departure. Each trip allows one dose. Unused doses stay in your stock. Healing restores 55% of maximum health, Rage grants 75% extra damage for 12 seconds and Shield prevents damage for 7 seconds.

## Rescue encounters

Look for blue villager markers. Gold rings show where to act. Stay close until each step completes. Marta needs a key. Ivy needs two vines cut, Odo has two enchanted seals and Ulf needs an axe to clear the timber. Clear stone and brace the mine for Sten, or collect herbs and salve for Liv. For Brom and Arne, run into the gold ring ahead of the moving wagon. Missed wagons circle back. Break Brom’s chains or get the cargo key for Arne. Completed steps persist on reload and across portal detours during the same expedition.

## Skeld Pass

Restore Gloomfen to open the highlands. Choose a field kit for the expedition and select a trail to start with a waypoint. Scout’s boots are selected by default. Gobsteel tools let you mine rimeglass within a portal. Skeld bosses bank 4, 6 and 8 rimeglass respectively. A level 3 forge can make a Rimeglass clasp for 12 rimeglass, 4 essence and 180 gold.

## Overworld

Tap Travel and choose Forest Valley. Follow the gold diamond to the brass key, unlock Marta’s cage, then gather 20 wood and 8 stone. The horn lesson pauses the action. Stand still for three seconds after sounding it. Restore the Inn and cook the first guest’s capshroom skewer with Marta’s supplies.

Once the Inn is open, return to Forest Valley. Follow the road north to Briar Hollow. Tap its gold prompt or press E to preview the encounter. Use Enter portal to step inside. Follow the torches north and stand by the altar for 3.5 seconds to wake the boss.

The circular compass tracks nearby gathering sites, threats and explored terrain. Tap it or press M to pause and open the regional chart. Tap a location or select a trail for a gold waypoint. Green dots mark plants and trees, grey marks stone, blue marks villagers, red marks foes, gold marks chests and purple marks special resources. The white marker is the hero. Exploration of each region earns 20, 40, 65 and 125 gold at 25%, 50%, 75% and 100%. Portal maps track their own coverage during the trip.

| Route | Forest Valley | Gloomfen |
| --- | --- | --- |
| North | E · Briar Hollow | B · Embervault |
| Southwest | D · Winterfang | A · Bloodfen |
| Southeast | C · Thorn Citadel | S · Sunken Crown |

Find living heartwood in Forest Valley portals. Mine bog iron in Gloomfen portals with gobsteel tools. Each boss has its own health and attack sequence. Each portal victory lights one stone at the sapling.

Leave portal returns to the same trip. The boss recovers on retreat. The horn takes the hero to the village. Defeat keeps 60% of ordinary loot, rounded up. Boss loot and exploration rewards go straight to the village. Boss victory seals that entrance. After restoring the realm, the preparation screen offers an optional new round at the same sites. Explored terrain and milestone rewards persist. Patrols and gathering nodes replenish on a fresh trip.

Saves from an older expedition use the previous wave rules until the hero returns home.

## Homestead

Tap Pantry inside the Inn. Each of the ten ingredients has its own place. Dimmed ingredients are out of stock. Tap one for gathering locations and recipes, or open Meals for cooked food. The Inn button returns to the guests.

Tap the Garden beds to plant and harvest. The Wizard Tower groups research into spells, talents and relics. All four buildings have distinct artwork at each level.

Tap the hero to inspect equipped items and carry spares between trips. Forging sends the previous item to the backpack. Equipment is shared across heroes. Compare and change it in the village.

Strength adds 1.5% attack power per point above 10, Intelligence adds 1%, Vitality adds 4 health and Agility adds 1% attack rate. Values below 10 apply the corresponding reduction. Each class starts with 40 points and gains one in each attribute per class level. Weapon, armour, tool and charm add bonuses in that order. The sheet shows starting weapon damage and attack cycles per second before food and expedition upgrades.

## Inn and Blacksmith

Tap the restored Inn. An order badge identifies each active patron. Tap the patron to cook, lift the pot when the flame reaches the golden centre and tap the checked order to serve. Pantry meals can also travel with you. The first order is ready on rebuilding. Later orders appear every 25 seconds up to the room limit. The five painted patrons remain seated while orders change.

Tap the restored Blacksmith, then Anvil. Review the gear you will replace before paying. Strike three hot spots as each shrinking ring meets the rim. The new item equips automatically. Equipment lists quality multipliers. Use Upgrade in either room for building improvements.

## Motion update

The camera shows more of the battlefield and follows the direction of movement. Each hero has three directional run cycles with mirrored side views, a breathing idle pose and three attack poses. Creature sheets use four poses per row. Combat uses compact health bars and directional crescent effects. Controls and combat pacing carry over from the Action update. 

## Action update

Movement now accounts for the angled camera. Hero and pet attack intervals are 32% shorter. Dodge is automatic and scales with Agility, Swift boots and Quick hands, up to 40%. Every ten kills in a chain earn three bonus gold. Keep the chain alive by defeating the next enemy within 2.75 seconds. Monsters patrol their own territories. Loot pickup and gathering are faster.

The original save keys are unchanged. Keep the same browser origin and port when upgrading. For a standalone file, back up the old file and use its existing filename and location, since browser file storage may be path-specific.

## First expedition

Choose a Wanderer. Tap the glowing gate or select Map. Choose Forest Valley and Set out. Walk beside trees and rocks until the loot comes to you. Bring back 20 wood and 8 stone for the inn. Combat, gathering and pickups are automatic. Get out of red areas before they fill. Head north for a chest. Sound the horn and stay still for three seconds. Falling keeps 60% of each item rounded up. Tap the upper-left Inn ruins to rebuild. Cook food for your next trip and serve guests for gold.

| Action | Touch | Keyboard |
| --- | --- | --- |
| Move in battle | Drag the scene | WASD or arrows |
| Drink potion | Tap the bottle | P |
| Return | Horn | H |
| Village | Tap a building or gate | Click a building or gate |
| Select gift | Tap card | 1 to 4 |
| Map | Map | M |
| Pause or close | Pause / × | Escape |
| Zoom | Pinch | Wheel or + and − |

Use the pause menu for goals, equipment and settings. Tap the objective at the bottom to see goals. Gold diamonds beside buildings indicate an affordable rebuild or upgrade. In the wilds, follow the blue markers to rescue villagers. Gloomfen opens when the Thornbound King falls.

## Development

- www/data.js contains the supplied Appendix A tables. To add a monster, give MONSTERS a unique key, stats, AI, colour and drops. Add a wave with start and end seconds, monster key and starting and ending spawn rates in MAPS. Add bespoke details in art.js if desired.
- Insert a quest in QUESTS with a unique id, title t, mark, done predicate, tip and gold. Add ch for a chapter. Test with a fresh save since the quest cursor follows array order.
- www/art.js decodes the illustrated WebP sprite sheets in www/art, crops the four-by-four frames and caches their variants. The title and ground textures are separate paintings. Run python bundle.py to export a standalone HTML copy from this project. The renderer uses horizontal and depth axes pre-rotated by 45 degrees, half-height depth projection, cached ground and depth-sorted sprites.
- www/main.js holds the game loop. Search for hall, generate, collect, monsters, attack, upgrade, step, render and finish. Local storage uses hhsave, hhtrip and hhopt. The game saves a trip every four simulated seconds and on page hide. Normal enemies and loose drops clear on resume.
- www/style.css styles the DOM sheets and controls. Baloo 2 subsets are bundled under the OFL in www/fonts. The vendored terminal QR generator includes its license in qr.

### Console checks

Enter the village first. These commands affect the current save. Use a separate browser profile for testing.

```js
hh.give('wood', 100)
hh.give('stone', 100)
hh.game.startWilds('forest')
hh.game.wilds.god = true
hh.game.wilds.t = 350
```

For a separate test use `hh.game.startWilds('fen')`, then set god again and advance to 419 seconds. Use `hh.stress(150)` during a fresh trip for a ring of slimes. Use the browser performance panel to check frame times. God mode persists with trip snapshots until turned off or the trip ends.

### Build checks and limits

1. Launch at 390 × 844 and 360 × 780. Check the title, selection, portrait controls and HUD. Rotate a narrow touch device for the upright prompt.
2. Test gathering, an upgrade, horn cancellation, a safe return and defeat. Reload mid-trip and use Continue your trip. Check the portal altar, retreat and boss victory.
3. Visit the inn with materials. Rebuild, cook and inspect the pantry before departure. Test the forge, crops, guest timers and research as you progress.
4. Check occlusion, telegraphs and night lighting on the target device. Some creatures, villagers and item icons share art. Animations, water, lighting and buildings use simplified procedural treatments. Six future realms are sealed.
5. Earlier builds had browser checks covering desktop Chromium and phone-sized viewports, including offline resume. Short headless Chromium checks with a 150-slime ring and continuous movement gave 56 FPS at 1280 × 800 and 60 FPS at 390 × 844. Results vary with hardware and scene. Real iPhone performance, full progression balance, touch hardware, Android back navigation and native packaging need device testing. The renderer still allocates temporary objects and uses some linear scans.
6. The Android configuration points at www. With Android Studio and a compatible Node version installed, run the commands below. In Android Studio use Build → Build APK(s). Re-run sync after web changes. The web layer listens for Android history back to dismiss sheets. Verify native back handling on the device.

```sh
npm install @capacitor/core @capacitor/cli @capacitor/android
npx cap add android
npx cap sync
npx cap open android
```

Run `python3 test_restoration.py` from the project folder with Node 20+ to rebuild the standalone file and simulate the three rituals, checkpoint and reward persistence, district swipes, all six repairs, interior activity links, old save migration, all eight rescues, town views, selection, first order, crafting, potion stocks and portal rendering with a mock canvas.
