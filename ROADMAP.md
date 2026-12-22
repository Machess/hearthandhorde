# Hearth & Horde • Wanderer 0.26.0

## 0.26 · Lost weapons and phone testing

- [x] Add three guarded camps between the Inn and portals. Save each cleared chest and show the next one on the map.
- [x] Give the stick a third-swing shove. Keep pets back during the search.
- [x] Offer Warrior and Ranger together at home. Restore the second kit at the Blacksmith.
- [x] Add a Warrior sweep, healing and a block counter. Reduce point-blank bow damage and apply each volley once per target.
- [x] Add a desktop phone setup page with QR codes by adapter, preferred network ordering and connection logging.
- [x] Test search checkpoints, both kit choices, third strikes, counters, arrow overlap and QR decoding in a simulated network.
- [ ] Confirm iPhone access on a physical home network and compare player clear times for both professions.

## Phase 1 · Character foundations

- [x] Choose a male or female Wanderer. Both start in a tunic with 75 HP, a 5-damage stick and no pet.
- [x] Animate walking and swinging the branch. Keep the rescue route and Inn supplies accessible without a portal.
- [x] Award health or attack on every kill, protect against long streaks and grant both for a first boss victory.
- [x] Keep permanent hero level, health and damage through defeat, reloading and profession changes.
- [x] Reduce gains against weak enemies using the highest level and equipment score taken on an expedition.
- [x] Have Marta reveal the lost weapons. Award a choice of professions after retrieving the chest.
- [x] Migrate legacy saves on the same browser origin and preserve unlocked professions.

## Phase 2 · Difficulty and exploration

- [x] Add five distance bands per realm, patrol camps, regional warnings and local levels on the compass.
- [x] Show recommended levels on portal sheets and adjust health across nine portals and three guardians.
- [x] Give elites Armoured or Fierce modifiers, wolves flanking approaches and ranged enemies lateral movement.
- [x] Cap new expedition loadouts at three weapons and four passives and tune attack timing, Might, Haste and Keen Eye.
- [x] Reduce invasion essence gains and keep full first-boss awards.
- [x] Verify both starts, three-hit slimes, defeat retention, Ranger unlock, save compatibility, all three rituals and portrait layouts.
- [ ] Measure real first-run completion times, gear requirements, invasion survival and all nine boss times without test overrides.
- [ ] Tune individual invasion rosters and guardian phases from those results. Test on real phones.

## Later work

- [ ] Phase 3 · Manual attribute spending, more equipment slots, tiers, rarity and loot comparisons.
- [ ] Phase 4 · Full profession mastery trees, specialisations and both appearances for remaining professions.
- [ ] Phase 5 · Full campaign and build balance across gear levels, devices and play styles.


## Core gameplay loop • Restoration 0.24.0

1. Prepare in town and choose an awakened leaf on Yggdrasil.
2. Explore the realm, rescue villagers and gather supplies.
3. Defeat the three portal bosses. Each essence lights one stone at the central sapling.
4. Begin the ritual when ready. Survive three minutes of waves, then watch the three spirits merge into the realm guardian.
5. Defeat the guardian to cleanse the land. Claim the treasure and permanent blessing.
6. Return home. A thread of light travels from the gate to the village Yggdrasil and grows one permanent branch bearing the restored realm’s foliage.
7. A spark runs along the branch and awakens the next playable leaf. Prepare for the next expedition or revisit a restored realm.

### Village Yggdrasil • Implementation checklist

- [x] Frame the existing Travel gate with the tree. Grow the canopy along the wall so the paths, hearth and building labels stay clear.
- [x] Give Midgard oak leaves, Gloomfen luminous water blossoms and Skeld Pass frost crystals. Let players tap a branch to review its blessing.
- [x] Save the victory immediately. Show the homecoming once, even after a reload. Replays never duplicate branches or blessings.
- [x] Reserve nine branches. After Skeld Pass, celebrate the three restored realms and keep the other six leaves sealed.

### Ritual of Restoration • 0.24.0

- [x] Add the central sapling, three rune stones, portal essence trails and a manual preparation prompt.
- [x] Implement six escalating waves, the ten-second Convergence, three illustrated guardians with attack poses and three combat phases.
- [x] Save a retry checkpoint. Restore the land, bank first-clear rewards and apply permanent blessings.
- [x] Preserve earned realm access for prior saves and keep the remaining six leaves sealed.
- [x] Add a separate trial build with full invasions or a jump to the Convergence.
- [x] Simulate all three campaigns, reloads, guardian retries, homecomings and replay reward checks.
- [ ] Playtest wave difficulty, guardian attack readability and tree touch targets on real phones.

## Phase 1 • Village foundation

- [x] Paint village background and set four plots around the square.
- [x] Create ruins and restored art for Inn, Wizard Tower, Garden and Blacksmith.
- [x] Keep selected hero and fox at the hearth.
- [x] Replace village walking with touch and mouse selection, including gate travel.
- [x] Show building levels, affordable upgrades and hover feedback.
- [x] Animate restoration, hearth, gate and forge smoke.
- [x] Show resources and a tappable objective. Tap hero for equipment.
- [x] Retain existing costs, services, save keys and progress.

## Phase 2 • Interiors 0.13.0

- [x] Illustrated Inn interior with patrons, individual orders and cooking.
- [x] Blacksmith interior with interactive forge, equipment and upgrades.
- [x] Check serving, pantry, three strikes, equipment persistence and five order targets.

## Homestead • 0.14.0

- [x] Give the Inn a stocked Pantry with clickable ingredients, prepared meals and a direct route back to the Inn.

- [x] Garden and Wizard Tower interiors, transitions and distinct higher-level artwork.

## Exploration • 0.15.0

- [x] Phase 3. Reduce foliage, create territories with limited populations and patrols, add a minimap, fog, reachable exploration percentage and rewards.
- [x] Add a painted regional map and routes to six ranked portals.
- [x] Check exploration, offline resume, retreat, defeat and independent seals.

## Impact • 0.16.0

- [x] Place a labelled progress bar beneath the hero for chopping, mining, chests, rescues, the altar and the horn.
- [x] Phase 4. Painted weapon and elemental effects with enemy reactions.
- [x] Check all five heroes and stress-test movement with 150 enemies at desktop and phone sizes.

## Hearthsong • 0.17.0

- [x] Phase 5. Layered audio, ambience, music and controls.
- [x] Time sword, bow and elemental cues to attacks and hits. Add original themes for village, trails, portals and bosses.
- [x] Add separate effects, ambience and music levels with legacy mute migration.

## Skeld Pass • 0.18.0

- [x] Phase 6. Unlock Skeld Pass after the Mire Mother and add three ranked portals.
- [x] Select a field kit and optional trail waypoint before setting out in any region.
- [x] Add rimeglass mining and guaranteed Skeld boss rewards for the level 3 forge clasp.
- [x] Simulate portal entry, save and reload, retreat, victory and separate seals for five heroes in all three regions.

## Yggdrasil • 0.19.0

- [x] Connect three illustrated realm leaves to travel, unlock requirements, preparation and progress.
- [x] Give all nine bosses distinct colours and show the terrain in each portal preview.
- [x] Add forest islands with starry edges, interconnected dungeon rooms and caves with one entrance and a large boss chamber.
- [x] Use the walkable area for spawning, patrols, knockback, map coverage and hero movement.
- [x] Retire the Space skill and manual dash. Display passive dodge chance on the character sheet and in the trip pack.
- [x] Add the town alchemist, three recipes and a single expedition dose on the combat HUD.
- [x] Animate the horn portal during the return countdown.
- [x] Give all eight villagers individual rescue art, props and tasks.
- [x] Keep the fox and summoned allies within six units and target nearby enemies.
- [x] Simulate routes to all nine altars, combat boundaries, potion consumption, interrupted return and independent seals for five heroes.

## Settlement • 0.20.0

- [x] Cap progression at Ruins, Hamlet, Village and Settlement. Show the next unlocks and milestone checklist.
- [x] Add a Trading Post with rotating supplies, a fishing pier and the Hero’s House with trophies and lighting.
- [x] Add three Guild contracts, companion selection and feeding, two gear slots and a Runesmith.
- [x] Cycle the harvest supper, travelling merchant and aurora vigil after contributions and productive trips.
- [x] Place nine leaves on Yggdrasil. Keep six sealed and limit playable destinations to Forest Valley, Gloomfen and Skeld Pass.
- [x] Simulate promotions, prior saves, trade, fishing, companion training, Guild payout persistence, runes and trophy selection.

## Hearthcraft • 0.21.0

- [x] Guide the player to Marta, then to wood and stone on a safe Forest Valley trail. Count supplies in storage and in the pack.
- [x] Pause for the horn lesson and offer an immediate return or continued exploration. Open monster portals and the Blacksmith after the Inn.
- [x] Stock the first guest’s skewer ingredients. Add a simmer meter, rising steam and a pot to lift off the fire.
- [x] Replace the smithing bar with three hammer blows on moving targets, with sparks and timed quality scoring.
- [x] Move the Alchemist to the left of the hero. Restore the ruined shop at Hamlet and brew in a painted workshop.
- [x] Add ordered ingredients and stirring sequences to all three potions. Save and pack only a completed dose.
- [x] Replace blue menu panels with rolled parchment, ink headings and leather buttons.
- [x] Simulate the opening trip through the first rebuild, potion use and both crafting games.

## Wayfarers • 0.22.0

- [x] Show four distinct painted stages in the square and the town guide. Refresh the view on promotion.
- [x] Put a carved Town guide sign below all four plots and clear of the Wizard Tower.
- [x] Highlight selected plots and the Alchemist on touch, mouse and keyboard focus.
- [x] Give Marta a locked cage and key, with tutorial guidance before gathering supplies.
- [x] Let players intercept moving prison wagons for Brom and Arne. Add rescue steps for Ivy, Odo, Ulf, Sten and Liv.
- [x] Simulate all eight rescues, mid-encounter reloads, stage changes and building selection.

## Districts • 0.23.0

- [x] Keep building names visible at every stage. Show padlocks and explain unlock requirements on tap.
- [x] Connect Town Square to the western Market District and eastern Adventure District with signs, horizontal swipes and arrow keys.
- [x] Place the Trading Post, Fishing Pier and Hero’s House by the lake at Village. Place the Beast Keeper, Guild and Runesmith by the waterfall at Settlement.
- [x] Paint six ruins and six restored buildings. Give each a dedicated interior view linked to its existing activity.
- [x] Reduce the town hero and companion scale. Limit walkers to one in the square and two in each side district.
- [x] Preserve unlocked shops on older saves. Simulate travel, repair, entrances, service links and save migration.

## Next session • Playtesting

- [ ] Check the road signs, swipe transitions and building labels on touch hardware.
- [ ] Expand the activity screens with bargaining, fishing tension, companion interactions and rune tracing.

- [ ] Check sign readability, building highlights and wagon interception on a physical phone.

- [ ] Test parchment, workshop hit areas and crafting timing on a physical phone.

- [ ] Playtest the new town screens, fishing timing and nine-leaf map on phones.
- [ ] Tune shop prices, contract rewards and companion strength after live play.

- [ ] Review Yggdrasil touch targets, potion controls, rescue labels and portal edges on physical phones.
- [ ] Balance boss patterns, passive dodge and potion costs after live play.
- [ ] Paint unique boss silhouettes beyond the current colour variants.

- [ ] Check the preparation screen and snowfall on phones. Test the balance of each field kit in combat.

## Village artwork

- [x] Animate the town-square hearth with a seamless hand-painted raster sequence. Show flames splitting and curling around the logs, glowing coals and rising embers. Check the loop at phone size.

## Inventory and character sheet

- [x] Open the selected hero's equipment sheet from the village. Arrange labelled gear slots around the hero, starting with weapon, armour, tool and charm. Show empty slots and a backpack grid for spare gear.
- [x] Tap an item to compare it with the equipped item, preview the stat changes, and equip or remove it. Return displaced gear to the backpack and preserve existing equipment on upgrade.
- [x] Show the four core attributes in this order: Strength (STR), Vitality (VIT), Agility (AGI) and Intelligence (INT). Show base, equipment bonus and total, alongside derived values such as health, armour, attack power and attack speed.

## Overworld and portal expeditions

- [x] Connect the village gate to a large explorable overworld. Use the planned fog of war, minimap and explored percentage. Distribute common gathering sites along routes, with occasional monster encounters near portals.
- [x] Place multiple discoverable portals per region. Before entry, show difficulty rank, likely monster families and clues to the exclusive resources inside.
- [x] Give each portal its own monster area, special gathering resources and boss. Reserve those resources for the portal interior.
- [x] Save each portal's state individually. Retreat, defeat and reloading leave an undefeated boss's portal open. Boss defeat secures rewards and closes that portal while other portals retain their own state.

- [ ] Playtest portal density, difficulty and material yields across all five heroes.
