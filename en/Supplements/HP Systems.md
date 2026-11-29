# Choosing an HP System

Different **HP** systems change the pace of encounters, the danger of individual hits, and the consequences of wounds. The following options can replace the standard mechanic.

> **Most of these options require separate balancing.** When replacing the **HP** system, reconsider *damage, healing, defense, abilities, and enemy stats*. Also decide what happens when *health* runs out and how it recovers. The numbers below are starting points for adjustment, not a finished balance. Basic system rules may need changes.

# Health Slots

Instead of a large **HP** pool, a **character** has a few *health slots*. Each separate source of *damage* fills a number of *slots* according to a shared scale. The *thresholds* are the same for every **character** and *damage* type.

The number of *slots* depends on *Body*:

| Body Rank | F | E | D | C | B | A | S |
| --------- | - | - | - | - | - | - | - |
| Slots | 1 | 2 | 3 | 5 | 8 | 13 | 21 |

First calculate final *damage*, including defense, **resistances**, and other *modifiers*, then convert it into *slots*. Assess every hit separately. Do not combine *damage* from several *attacks* during a **turn** to determine a category.

| Final Damage | Hit Severity | Slots Filled |
| ------------ | ------------ | ------------ |
| Less than 10 | Weak | 0 |
| 10–19 | Noticeable | 1 |
| 20–39 | Strong | 2 |
| 40–59 | Powerful | 5 |
| 60–99 | Crushing | 8 |
| 100–200 | Lethal | 15 |
| Every additional 10 damage beyond the threshold | *Beyond categories* | 1 more |

For example, 12 *damage* fills one *slot*, 28 fills two, and 69 fills eight. Wider bands keep the number of *slots* small despite a large range of *damage* between ordinary weapons and the strongest **abilities**.

*Damage* below the first *threshold* does not accumulate between hits. Filling no *slots* means the blow did not significantly harm *health*. Other consequences are determined separately.

When all *slots* are filled, the **character** reaches the **condition** corresponding to zero **HP**. Healing must state how many *slots* it clears or have a separate conversion rule. Do not directly import numerical healing values from the basic system.

This option simplifies bookkeeping and emphasizes the difference between an ordinary hit and a heavy blow. It suits adventure fantasy, cinematic fights, and games with small *health* pools. However, a *damage* bonus matters only when it crosses a *threshold*. Weak *attacks* and damage over time may become harmless and need separate adjustment.

Inspiration: [Daggerheart](https://www.daggerheart.com/srd/) — converting *damage* into *slots* through *thresholds*.

# Toughness and Wounds

A **character** has *Toughness*, against which incoming *damage* is compared, and a small *wound* limit. *Toughness* can depend on *Body* and defense. A weak hit does no significant harm, a sufficiently strong hit disrupts combat effectiveness, and exceeding the *threshold* substantially inflicts a *wound*. An especially powerful hit can inflict several *wounds* at once.

For example, a hit might force a **character** back or remove their next *movement*, while a severe wound restricts **actions** until they receive help. At the *wound* limit, the **character** can no longer continue **combat**.

This option emphasizes protection and the danger of individual hits. It suits firefights, military stories, harsh adventures, and action games where an experienced hero can survive gunfire but remains vulnerable to a well-placed shot.

The advantage is avoiding lengthy **HP** subtraction: a hit either overcomes protection or does not. The drawback is sudden changes in danger and escalating penalties that make escape increasingly difficult for an injured **character**. Choose *thresholds*, the number of *wounds*, and their consequences together.

Inspiration: [Savage Worlds](https://peg-swade.s3-us-west-2.amazonaws.com/SW_Test_Drive_2020.pdf) — comparing *damage* with *Toughness*, disruption of combat effectiveness, and *wounds*.

# Combat Reserve and Bodily Health

*Health* is divided into two pools. The *combat reserve* represents the ability to avoid serious wounds: maintaining position, dodging, and turning blows into glancing hits. *Bodily health* represents direct physical injury.

Ordinary *damage* reduces the *combat reserve* first, with any excess affecting *bodily health* once the reserve runs out. The *combat reserve* recovers quickly in safety, while *bodily health* requires treatment and time. Severe damage can also leave **injuries**.

You can implement this option through [Barriers](Barriers.md). It suits expeditions, dungeons, adventures with consecutive encounters, and stories where heroes take frequent risks but serious wounds should remain significant.

Its advantage is letting characters return to action quickly after minor **combat** while preserving the weight of real wounds. Its drawback is tracking two **resources**. If the *combat reserve* is too large or recovers without limits, individual encounters may cease to be threatening.

Inspiration: [Cairn](https://cairnrpg.com/second-edition/players-guide/core-rules/) — protection from hits, after which *damage* affects a **character's** physical condition. The two-pool division here is an adaptation of that idea.

# Health by Body Part

The head, torso, and limbs have separate *health* pools or damage conditions. A hit affects a specific body part, and the consequences follow its function: an injured leg impedes movement, an injured arm hinders weapon use, and a damaged eye affects sight.

For this option, define how hit locations are selected, rules for targeted *attacks*, and the consequences of destroying vital parts. Armor, healing, prosthetics, and recovery may also apply to individual parts.

This suits detailed tactical fights, survival, cyberpunk, biopunk, and hunting creatures with vulnerable organs. Advantages include meaningful equipment, ways to disable opponents without killing them, and varied consequences. Drawbacks include more bookkeeping and slower **combat**. Do not simply combine body-part pools into a single total: losing an arm and destroying the torso have different consequences.

Inspiration: [RimWorld](https://store.steampowered.com/app/294100/RimWorld/) — damage to individual body parts and its effect on a **character's** capabilities.
