# Contents

- [Preface](#preface)
  - [Description](#description)
  - [Definitions](#definitions)
  - [What Do You Need to Play?](#what-do-you-need-to-play)
- [Basic Rules](#basic-rules)
  - [Game Master and Player](#game-master-and-player)
  - [Ranks](#ranks)
  - [Character](#character)
    - [Attributes](#attributes)
    - [Character Rank](#character-rank)
    - [Stats](#stats)
      - [Hit Points (HP)](#hit-points-hp)
        - [Fixed](#fixed)
        - [Progressive](#progressive)
      - [Defense Rating (DR)](#defense-rating-dr)
      - [Movement Speed](#movement-speed)
      - [Exhaustion](#exhaustion)
    - [Death](#death)
    - [Traits](#traits)
    - [Abilities](#abilities)
      - [Fixed Abilities](#fixed-abilities)
      - [Improvised Abilities](#improvised-abilities)
    - [Effects](#effects)
      - [Conditions](#conditions)
    - [Items](#items)
    - [Inventory](#inventory)
    - [Inspiration](#inspiration)
  - [Conflict](#conflict)
    - [Check](#check)
      - [Group Check](#group-check)
    - [Critical Success and Failure](#critical-success-and-failure)
    - [Advantage and Disadvantage](#advantage-and-disadvantage)
    - [Difficulty](#difficulty)
  - [Combat](#combat)
    - [Initiative](#initiative)
      - [Surprise Round](#surprise-round)
    - [Turns](#turns)
      - [Hesitation](#hesitation)
    - [Zones](#zones)
    - [Actions](#actions)
      - [Bonus Action](#bonus-action)
      - [Reactions](#reactions)
        - [Opportunity Attack](#opportunity-attack)
    - [Flanking](#flanking)
  - [Calculations](#calculations)
    - [Basic Attack](#basic-attack)
    - [Check Difficulty](#check-difficulty)
    - [Critical Success](#critical-success)
    - [Enhancement Through Exhaustion](#enhancement-through-exhaustion)
  - [Rest](#rest)
  - [Flow of Play](#flow-of-play)
    - [The Basic Cycle](#the-basic-cycle)
    - [Session Zero](#session-zero)
    - [Metagaming](#metagaming)
    - [Progression](#progression)
- [For the Player](#for-the-player)
  - [Character Creation](#character-creation)
    - [Concept](#concept)
    - [Backstory](#backstory)
    - [Mechanics](#mechanics)
    - [Equipment](#equipment)
  - [Roleplaying](#roleplaying)
- [For the Game Master](#for-the-game-master)
  - [Supporting the Players](#supporting-the-players)
  - [Story](#story)
    - [Setting](#setting)
    - [Storyline](#storyline)
    - [Cast](#cast)
    - [Locations](#locations)
    - [Duration](#duration)
  - [Scenes](#scenes)
    - [Building Scenes](#building-scenes)
    - [Running Combat](#running-combat)
      - [Objective](#objective)
      - [Environment](#environment)
      - [Unusual Actions](#unusual-actions)
      - [Exhaustion](#exhaustion-1)
      - [Improvised Abilities](#improvised-abilities-1)
      - [Enemy Behavior](#enemy-behavior)
      - [Improvised Combat](#improvised-combat)
      - ["Boring" Combat](#boring-combat)
      - [Game Master vs Players](#game-master-vs-players)
  - [Improvisation](#improvisation)
  - [Balance and Damage](#balance-and-damage)
  - [Character Deaths](#character-deaths)
  - [Tools](#tools)
- [Appendices](#appendices)
  - [Appendix A. Example Collection](#appendix-a-example-collection)
  - [Appendix B. Extensions](#appendix-b-extensions)

---

# Preface

## Description

**Nimora** is a universal, lightweight tabletop role-playing system. Its basic mechanics provide a framework designed to allow the broadest possible interpretation across different settings and systems.

> The system rests on one principle: **Players can do anything they want if they can convince the Game Master that it is possible**. Every idea builds on this principle, and every game mechanic supports this freedom. **Players** can interpret the world's rules and improvise with their capabilities in a wide variety of ways.

The system assumes that you will create your own **traits**, **abilities**, **items**, and even individual mechanics. However, you can use the examples in the [Appendices](#appendices) or other tabletop RPG systems as a starting point.

> For **Character** sheets and other materials you would like to print, use the [dedicated section of the official website](https://natearasti.github.io/Nimora/assets).

## Definitions

- *Rounding* is always up.
- A *session* is one sitting of the game.
- A *campaign* is a long, connected series of games.
- A *one-shot* is a game lasting a single *session*.

## What Do You Need to Play?

1. **Game Master**\
   The person who creates the world, story, and adventures. They guide the process and run the game.
2. **Players**\
   People who take part in the game and play the roles of **Characters**. They experience the game through these **characters**, whom the **Game Master** leads through adventures.
3. **Dice**\
   You can use digital dice rollers, but physical dice are strongly recommended. A standard set is enough for the basic mechanics: `d4`, `d6`, `d8`, `d10`, `d12`, `d20`, and `d100`. Ideally, every **Player** should have a set.
4. ***Optional Things to Help You Immerse Yourself***:
   1. **Put the Outside World Aside**\
      Playing is more enjoyable when you focus on the game and set aside outside distractions for a few hours. Do not take this rule too far, but do not ignore the importance of concentration either.
   2. **A Table and Chairs**\
      It is much easier to focus when everyone is seated around the same table.
   3. **A Separate Place for the Game Master**\
      This will probably happen naturally because the **Game Master** needs to face the **players**, but it is worth mentioning that they should sit separately from the others. Sitting a little farther away or using a screen, laptop, or similar barrier is enough.
   4. **Character Sheets and Notes**\
      Having **Character** information written or printed on paper in front of the **Players** helps immersion more than keeping it only in memory or on phones. Every **player** can use a notebook or a few sheets of paper. This also encourages handwritten notes, which helps **Players** pay more attention to their **character** and the story as a whole.
   5. **Props**\
      Miniatures, a battle map, and other props can improve immersion and make situations easier to understand, especially **combat**. They do not need to be expensive, detailed miniatures or elaborate terrain models. Small household objects, including dice, can stand in for miniatures, and you can draw a map on paper. The **Game Master's** descriptions and the **players'** imagination will fill in the rest.

---

# Basic Rules

## Game Master and Player

**Players** set out on an adventure: a story created by the **Game Master**. They take on the roles of fictional **Characters** and describe their actions, while the **Game Master** describes the consequences.

## Ranks

Much of the system relies on **ranks**. They help **players** understand what **Characters** can do without dealing with large amounts of numbers and calculations.
Using **ranks** is strongly recommended wherever you need to indicate strength, rarity, importance, and similar qualities. Each **rank** has a numerical equivalent used in calculations.

**Ranks**:

| Rank  | Modifier | Description                                                                                                                                                                                                                                                                  |
| ----- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **F** | `-6`     | Absolutely nothing. An **item** at this rank is literally useless rubbish or dust. As the rank of the *Body* **attribute**, it might describe a mosquito.                                                                                                                    |
| **E** | `-4`     | A person with no relevant talent or skill. A sword of this **rank** would be rusty and still functional, but poorly suited to real fighting.                                                                                                                                 |
| **D** | `-2`     | An **item** of this quality is fairly ordinary, but worth at least some money. Someone who has only just learned to read in a typical medieval fantasy setting probably has this **rank** in *Mind*.                                                                         |
| **C** | `0`      | This **rank** describes solid, good-quality things. Soldiers in a small town's garrison have a full set of equipment, both armor and weapons, of this **rank**. Someone who has learned to hold a weapon and completed basic training has roughly this **rank** in using it. |
| **B** | `+2`     | People of this **rank** can already solve many problems on their own. "Excellent" is a good description. Expensive books, a master smith's standard sword, and similar things belong here. These heights can be reached through effort alone.                                |
| **A** | `+4`     | A genuinely exceptional **rank**. Reaching it means surpassing about 90% of those around you. Hard work alone is no longer enough: considerable talent and experience are needed. Martial arts masters have roughly this **rank** in their fighting skills.                  |
| **S** | `+6`     | This **rank** is extremely broad because comparisons become difficult when the subjects are *legendary*. It marks exceptional uniqueness and should be used carefully.<br>Literally a ***"Legendary Rank"***, beyond the understanding of "ordinary mortals."                |

To describe especially weak or powerful **characters** and **items**, repeat the extreme **ranks**, such as *SSS* or *FFF*.
To show an intermediate stage between **ranks**, use notation such as *B+*: better than *B*, but not yet *A*. This adds +1 to the original *modifier*.

Remember that **ranks** are relative to the standards of the world. In a far-future cyberpunk setting, for example, basic literacy is unlikely to guarantee a **Character** a *Mind* **rank** of `D`.

For example, a **Character** who is a scholar and has never held a weapon might have a low **rank** in using a rapier (*E*), while their alchemical skills could be very high (*A* or *B*).
Use the same principle to assign **ranks** to tools and equipment, describing their quality and capabilities.

## Character

The **Player** and **Game Master** can describe the actions, feelings, and thoughts of the **Characters** they play. A **Character** has **Attributes**, **Traits**, and **Abilities** that represent their mechanical features. The **Player** plays their own **Character**, while the **Game Master** plays every **Non-Player Character**.

### Attributes

Each **Character** has **attributes** describing their capabilities and expertise in particular areas. Each **attribute** is represented by a **Rank**.

| Attribute | Description |
| --------- | ----------- |
| **Body** | Physical capability, endurance, pain, fatigue, health.<br>*Examples*: force of a blow, toughness, physical exercise, and so on. |
| **Agility** | Body control, accuracy, reactions, coordination.<br>*Examples*: precision of physical actions, speed, balance, stealth, and so on. |
| **Mind** | Analysis, logic, memory, connecting facts.<br>*Examples*: investigation, analysis, reasoning, and so on. |
| **Intuition** | Instinct, empathy, the feeling that "something is wrong here."<br>*Examples*: impressions, gut feelings, and so on. |
| **Will** | Mental resilience, self-control, resistance to fear and pressure.<br>*Examples*: staying sane, resisting horrifying scenes, fear, pressure, and so on. |
| **Influence** | The ability to affect others through charisma, authority, or pressure.<br>*Examples*: charm, eloquence, intimidation, cool confidence, status, and so on. |

Every **attribute** has a **rank**.

### Character Rank

A **Character's Rank** is a rough indication of their overall capabilities and is not used in calculations. You can use the most common **attribute rank**, choosing the higher one in a tie.

> For example, a **Character** with the **attributes**
> *A*, *B*, *B*, *C*, *C*, *E*
> is a *B*-**rank Character**.
> The **Game Master** can interpret this calculation freely.

### Stats

#### Hit Points (HP)

A **character's** initial *health* and *Hit Die* are determined by their *Body* **rank**.

| Body Rank | Hit Die | Base Health | Average |
| --------- | ------- | ----------- | ------- |
| **F** | `1` | `1` | 1 |
| **E** | `1d4` | `5 + 1d4` | 8 |
| **D** | `1d6` | `10 + 1d6` | 14 |
| **C** | `1d8` | `15 + 1d8` | 20 |
| **B** | `1d10` | `20 + 1d10` | 26 |
| **A** | `1d12` | `25 + 1d12` | 32 |
| **S** | `1d20` | `30 + 1d20` | 41 |

There are two ways to determine a *Hit Die* result:

- *Roll Honestly*\
  You can also allow rerolling a one, the lowest result, so that these already infrequent rolls do not feel too disappointing.
- *Take the Average*\
  Simply use the die's average result.

This is only base *health*. Experienced **characters** endure hardships, battles, and training that increase their *health*. This can be represented by a *Health Level*, which is 1 at base *health*: the number of *Hit Dice* rolled. This level can be public or hidden because it is used only when calculating initial *health* or recalculating it, for example after *Body* increases.

Choose one of two approaches to *health* progression according to your situation and preferences.

##### Fixed

For a short *campaign* or a *one-shot*, there is little reason to track *health* progression. Calculate each **Character's** *health* once at the start, using a *Health Level* appropriate to the game.

##### Progressive

In a long *campaign*, *damage* will eventually begin to greatly exceed the **Characters'** available *health*. To avoid losing balance, periodically increase *health* by a *Hit Die* roll. For example, after every difficult battle, ask the **players** to roll their *Hit Die* and add the result to their maximum **HP**.

If a **Character's** *Body* **rank** changes, recalculate all their *health* using the new values, but do not reduce it below its previous total.

#### Defense Rating (DR)

Defense Rating describes how physically protected a **Character** is. It can represent bodily toughness, dodging, skillful fencing, and similar factors.
By default, it equals 12 plus the higher of the *Body* and *Agility modifiers*:

$$
DR = 12 + max(M_A, M_B)
$$

where

- $M_A$ is the *Agility Modifier*
- $M_B$ is the *Body Modifier*

This calculation describes *passive defense*. The **Game Master** is also strongly encouraged to use *active defense*, calculating Defense Rating with the situation in mind. For example, if an enemy attacking with a rapier aims at an eye, increase **DR**: the *attack* demands greater accuracy, and the opponent instinctively protects their eyes more actively. Exposed areas present the opposite situation. They are easier to hit, but the *damage* of such an *attack* might be reduced.

**Items**, **traits**, and **abilities** can raise or lower **DR**. For example, unfamiliar armor can prevent a **Character** from using their *Agility modifier* to calculate **DR**. In that case, use their *Body modifier*.

#### Movement Speed

This indicates how far a **Character** can move during one **Turn**.
By default, all **Characters** have a *speed* of **5 meters**, which can change with the situation.
Battle maps are usually divided into 1-meter spaces.

#### Exhaustion

The degree to which a **Character** is overexerted. This is a universal "currency" for using **abilities** and taking other demanding **actions**. It gives **Players' actions** a cost and encourages them to think them through and act efficiently. It also allows critical situations in which a **Character** is still alive but too exhausted to act.

**Exhaustion** is tracked numerically for ease of use. Reaching certain numerical *thresholds* applies **effects** to the **Character**. These end only when **exhaustion** falls below the corresponding *threshold*. The default **exhaustion** stages are:

0. The **Character** is full of strength and energy
1. **Disadvantage** on all **Checks**
2. *Movement speed* falls to 0; no **Bonus Action**
3. The **Character** falls *unconscious*

The *step* between *thresholds* uses the highest of the *Body*, *Mind*, and *Will modifiers*. The *thresholds* for stages 0, 1, 2, and 3 are calculated from this *step*:

$$
Step = max(1,\ 5 + max(BodyModifier,\ MindModifier,\ WillModifier))
$$
$$
Threshold_i = Step * i
$$

For example, with the **attributes** *Body* (+2), *Mind* (0), and *Will* (−2), the *step* is 7: 5 plus the *Body modifier*. The *thresholds* are reached at 7, 14, and 21 **exhaustion**, respectively.

Because **Exhaustion** is a "currency" for **abilities** and **actions**, its use needs limits:

The limit on how much **Exhaustion** a **Character** can spend at once is half the *step*, rounded up. For example, with a *step* of 7, the limit is 4 points. Exceeding the limit counts as an **action** beyond the **Character's** capabilities:

- You can simply forbid exceeding this limit.
- You can allow it at a high cost: the **Character** suffers serious *injuries* and/or takes *damage* equal to one *Hit Die* roll for every additional point spent beyond the limit.

The **Players** and **Game Master** should agree on which approach to use.

Spending **Exhaustion** can strengthen a **Character's** actions, but it also brings them closer to the *thresholds* that impose penalties. Opponents can spend **Exhaustion** to strengthen their **actions** too. **Players** must decide when the effect is worth the risk.

### Death

When a **Character's HP** falls to 0, they are *dying* and completely *incapacitated*. Without help, they will die. In **Combat**, there are 3 **rounds** in which to provide *Help*, measured by the dying **Character's turns**. Each *attack* against them reduces the number of **Turns** left for *Help*. Outside combat, the limit is 1 minute, and any *attack* immediately removes the **character's** chance to receive *help*. Helping a dying character takes an **Action**.

If the **Character** receives help, they get up with 1 **HP** but immediately gain **Exhaustion** equal to one *threshold step*. With *thresholds* of 7, 14, and 21, for example, they gain 7 **Exhaustion** after receiving *Help*.

### Traits

Features that define a **Character's** strengths and weaknesses. They should describe different sides of the **Character**, add depth, and encourage **players** to roleplay. They directly affect the whole game experience and should follow from the **Character's** history and personality, as well as reflect their development during play.
For example, a **Character** trained for military service since childhood who has devoted their life to warfare might have these **traits**:

- **Martial Weapon Proficiency** — *A* (+4)
- **Discipline**\
  Years of training have developed strict self-control and mental resilience.
  +2 to **checks** against fear.
- **Subordination**\
  Cannot readily defy their superiors. A *Will* **check** with **disadvantage** is required to disobey an order.
- **Callousness**\
  A harsh childhood and upbringing have left them without adequate empathy.
  **Disadvantage** on *empathy* **checks**.

### Abilities

**Abilities** give a **Character** special options with conditions and costs. Their **rank** represents proficiency, while their cost depends on the strength of the effect and how well the ability has been mastered.
For example, a **Character** proficient with a halberd can fight with it normally. If they devise an unusual technique, using it costs some **exhaustion**, and its **ability rank** depends on how well they have mastered the technique. Simple, frequently used techniques may cost very little or nothing at all.

A *fixed* **ability** describes a practiced technique. An *improvised* **ability** describes what the **Character** can do in general. The **Character** can devise techniques on the spot, and the **Game Master** assigns improvisation penalties based on the situation. The **Character** can practice a specific technique and record it as a separate *fixed* **ability**. Once learned, the technique carries no improvisation penalty.

#### Fixed Abilities

A *fixed* **ability** has predetermined conditions, a base cost, and an effect.

Example **ability**:
*Tendon Cut* — *B* (+2)
The **Character** aims a strike at an opponent's tendon. On a success, the opponent can no longer use the injured limb normally and also takes the halberd's base *damage*.
Costs 2 **Exhaustion** and requires a hit **check**.

#### Improvised Abilities

Some **abilities** have a broader, conceptual description. A **Character** can use them as a basis for improvisation and devise new applications during play.

Example **ability**:
*Ice Magic* — *B* (+2)
The **Character** can create and control ice.

For each improvised technique, the **Game Master** sets its conditions, base cost, and *difficulty modifier* based on the situation. This modifier makes the **Character's** own **check** harder or makes the **check** easier for the target resisting the technique.

The **Character** declares that they are spending 3 **Exhaustion** to create a huge icicle and launch it at an enemy. The **Game Master** adds the improvisation *difficulty modifier* to the enemy's **DR**. The sum is the *difficulty* of the hit **check**.

If the **Character** tries to freeze an enemy, the enemy makes a *Body* **check**. The **Game Master** subtracts the improvisation *difficulty modifier* from that **check's** *difficulty*.

If the declared **Exhaustion** exceeds the technique's base cost, the entire excess goes toward [enhancement](#enhancement-through-exhaustion). The **Game Master** tells the **Player** after the declaration, once the amount is final.

### Effects

Statuses applied to or acquired by a **Character**. They can be positive, negative, or neutral.
For example, a rogue slips a laxative into a **Character's** tea. After drinking it, they gain the *"Stuck in the Bathroom"* **effect**.

#### Conditions

| Name | Description |
| ---- | ----------- |
| **Prone** | The **Character** can move only by crawling until they stand up, ending this **condition**. Standing costs half their maximum *movement*. Their *attack* rolls have **disadvantage**. Melee *attacks* against them have **advantage**, while ranged *attacks* have **disadvantage**. |
| **Incapacitated** | The **Character** cannot take **actions**, including **bonus actions**, or **reactions**, cannot move, and automatically fails **checks** against *grappling*. |
| **Stunned** | The **Character** is *incapacitated*, cannot speak, automatically fails *Body* and *Agility* **checks**, and *attacks* against them have **advantage**. |
| **Restrained** | The **Character** automatically fails *Agility* **checks**, makes all *attacks* with **disadvantage**, and cannot move. *Attacks* against them have **advantage**. |
| **Unconscious** | The **Character** is *incapacitated*, cannot speak, and is unaware of their surroundings. They drop whatever they are holding and fall down. All *attacks* against them have **advantage**, and every hit is **critical**. |
| **Frightened** | The **Character** makes all **checks** with **disadvantage** while the *source of fear* is within sight. They cannot willingly approach the *source of fear*. |
| **Terrified** | The **Character** is so *frightened* that they do everything they can to *flee* the source of fear without trying to resist. |
| **Charmed** | The **Character** cannot attack or otherwise harm whoever charmed them. The *charmer* has **advantage** on all *social checks* against the *charmed* character. |
| **Blinded** | The **Character** cannot see and automatically fails all *sight*-based **checks**. *Attacks* against them have **advantage**. |
| **Deafened** | The **Character** cannot hear and automatically fails all *hearing*-based **checks**. |

### Items

Physical objects that fill the world and that **Characters** can collect and use.
**Items** can also have **ranks**. A **rank** describes an **item's** quality, power, rarity, convenience, or degree of refinement. This makes its value easy to understand without a long list of numbers.

For example:

- a rusty saber might have **rank** *D*
- a good military rapier might have **rank** *B* and be a reliable weapon without additional penalties
- a legendary blade might have **rank** *A* or *S*, grant special **effects**, or unlock an **Ability**

### Inventory

The **items** a **Character** has available for quick use.
The **Game Master** is encouraged to let **Players** keep things in their **Inventory** as long as they can explain how they store and carry them.

### Inspiration

A **resource** the **Game Master** awards to a **Player** at their discretion, usually for good play or **Character** roleplaying.

**Inspiration** can be spent to:

- Reroll *any* die.
- Use an enhanced version of a **Character's Ability**.\
  **Inspiration** provides the effect of [enhancement through Exhaustion](#enhancement-through-exhaustion) as if the **Character** had spent 3 additional points of **Exhaustion**. The **Character** pays the ability's base cost, and **Inspiration** covers the enhancement. The **Game Master** can adjust the amount of enhancement to suit the situation.

## Conflict

A **Conflict** is a situation in which a **Character's** actions have an uncertain outcome resolved by a **check**. If several participants make **checks**, the highest result wins. Participants tied for the highest result reroll until there is a winner.
For a one-sided **check**, use a passive *difficulty*. The **Game Master** sets it based on the situation or calculates it from the relevant **Character's** or **object's** stats.

### Check

A **Check** determines an **action's** outcome with a die roll. Unless stated otherwise, roll `1d20` and add the relevant **Attribute modifier** and any additional *modifiers*. The **Check** succeeds if the result is at least the *difficulty*:

$$
1d20 + AttributeModifier + AdditionalModifiers \ge Difficulty
$$

A "successful" **check** does not necessarily mean entirely positive consequences for the **Character**. It may only determine how severe the consequences are.

> A *"flat check"* is a **check** that is not tied to any **attribute** and receives no *attribute modifiers*.

#### Group Check

Sometimes **Players** can or must make **checks** together outside **combat**. To maintain the game's pace, use the following guidelines:

- If the **Players** want to do something, such as search a room, allow only 2 **Players** to take part:
  - One rolls with **advantage**, representing the other's assistance.
  - Or both make separate **checks** and use the higher result.
  - You can allow others to join, but at a greater cost in game time.
- If the **Game Master** calls for a group **check**, such as *stealth*, everyone rolls:
  - If participants help one another, the group can use the average of all results.
  - If participants act independently, each uses their own result.

### Critical Success and Failure

A **critical success** makes any **Check** successful regardless of *modifiers* and *difficulty*. A **critical failure** does the opposite. By default, a **critical success** occurs on a **`20`**, and a failure on a **`1`**. **Traits** or **Abilities** can change these values.

In some circumstances, a **critical success/failure** can directly alter the outcome to create a sense of unusual luck or misfortune and make the situation more vivid. However, a **critical success or failure** does not always mean an automatically successful **action** or a deadly turn of events. Absolutes are inappropriate here. Consequences should make the result stand out without making absurd actions possible. Think of them as a "small miracle" or "a major stroke of bad luck."

Even a **critical success** may sometimes require considering the result with *modifiers*. For example, a **Character** tries to deceive a perceptive politician and rolls a **critical success**, but is a terrible liar with a total *modifier* of −6. The politician has +8 to recognizing *deception* and rolls 18. A direct comparison gives 14 against 26. In this situation, do not simply award the **Character** victory or defeat. Choose an intermediate outcome that satisfies the **Player** despite their poor stats. Perhaps the politician treats their story as a joke and changes their attitude toward the group from hostile to friendly, but still wants to hear the truth.

### Advantage and Disadvantage

**Advantage** represents a **Character's** favorable position in a situation. Make the **check** twice and use the better result. With **Disadvantage**, use the worse of two results instead.
When multiple sources of **advantage** and **disadvantage** affect a **check**, the **Game Master** should cancel them out in pairs. With equal numbers of sources, the **Character** makes a normal roll. If sources of one kind remain, the **Character** rolls two dice and uses the result dictated by **advantage** or **disadvantage**. For example, 2 sources of **advantage** and 1 source of **disadvantage** give **advantage**. Special **traits** or **abilities** can change the number of dice.

### Difficulty

The *difficulty* of a **Check** in a one-sided **conflict** depends on the situation before the roll. It is a numerical *threshold* that must be reached. The **Game Master** can adjust a **check's difficulty** to the context to create tension and interesting situations.

A **conflict** with several active participants usually involves opposed **checks**. To reflect unequal circumstances, the **Game Master** can grant **advantage** or **disadvantage** just before the **check**. For example, a **Player** who delivers an excellent speech to persuade a guard to release them might receive **advantage**.

## Combat

**Combat** is divided into **rounds**, each containing the **Turns** of all participating **Characters**. These **turns** are considered to happen simultaneously. A **round**, and each individual **Turn**, represents about 6 seconds of game time.

### Initiative

Before **Combat** begins, and when joining it, every participant makes an *initiative check* using *Agility* to determine **Turn** order. Tied **Characters** reroll to establish their order or act in an order chosen by them or the **Game Master**.

> **Critical success and failure** do not change the *initiative* calculation, but respectively grant an additional **action** or remove the **Character's action** on their first **turn**.

#### Surprise Round

At the start of combat, the **Game Master** determines which **Characters** the attack caught *by surprise*. If anyone is surprised, the first **round** is the *surprise round*. Everyone rolls *initiative*. Surprised **Characters** skip their first **turn** and cannot use **reactions** until that **turn** comes up in *initiative* order. Everyone else acts in *initiative* order. Skipping a **turn** also forfeits any additional **action** granted by a critical success on *initiative*.

### Turns

Combat is divided into **Turns**, each belonging to an individual **Character**.
Allied **Characters** with consecutive **turns** can act together.

#### Hesitation

Sometimes **players** spend too long deciding what to do on their **turn**, slowing the game and preventing others from playing. The suggested *hesitation* mechanic addresses this: if a **player** cannot take their **turn** for too long, their **character** hesitates and skips it. This is easy to roleplay and fit into the story. The same rule should apply to the **Game Master**, and the participant should be warned before it is enforced.

### Zones

The **combat** area is divided into zones within which a **Character** can move freely. Leaving the current zone spends *movement*.

Usually, the map is divided into squares of 1 meter each, allowing **characters** to move 5 squares per **turn**.
Other layouts, such as hexagons, can use the same movement principles with differently arranged zones.

A **Character** normally cannot end their *movement* in an occupied zone. An exception is possible, for example, when one **Character** stays in the air above another or climbs onto them.

### Actions

By default, a **Character** can take only 1 **action** and 1 **bonus action** per **turn**, plus 1 **reaction** per **round**. They also have a *movement* allowance equal to their *speed*. **Traits** or **Abilities** can change these limits.

**Actions** must fit within the **turn's** time frame and be feasible. Examples include:

1. **Attack**\
   Deal *damage* to an opponent, move them, injure them, and so on.
2. **Resist**\
   Try to remove an **Effect** or resist its influence.
3. **Help**\
   You can help another **Character**:
   1. Stabilize if they are *dying*.
   2. *Resist* an effect.
4. **Disengage**\
   Your *movement* provokes no *opportunity attacks* until the end of your **turn**.
5. **Dash**\
   Increase your *movement* allowance for this **turn** by your *speed*.
6. **Dodge**\
   You can Dodge if you have spent none of your *movement* this **turn**. Dodge spends your **action** and your entire *movement* allowance. Until the start of your next **turn**, *attacks* against you have **disadvantage** if you can see the attacker, and your *Agility checks* have **advantage**.
7. **Grapple**\
   Try to grab and hold another **Character**. Both of you make opposed *Body checks*.
8. **Influence**\
   Affect another **Character's** behavior without making a physical *attack*.
9. **Hold**\
   Hold an **action** until an event occurs within the **round**. This spends both your **action** and **bonus action**. When the trigger occurs, spend your **reaction** to perform or cancel the **action**. Spent **resources** are not refunded even if the **action** never happens. For example, holding a spell to use against the first creature to approach spends its **Exhaustion** when you *hold* it, regardless of the eventual outcome.
10. **Prepare**\
    Prepare a larger or longer **action** for the next **turn**. Depending on the circumstances, this can grant **Advantage** on that **action**, as with aiming.
11. **Team Action**\
    Combine your **turn** with another **Character's turn** if there are no enemy **turns** between yours. Each participant spends the resources required for their part of the **action**.

#### Bonus Action

A **bonus action** allows **Characters** to do something that takes only a moment and little effort. Examples include:

- **Examine/Analyze**\
  Try to learn something about the **area**, **characters**, **items**, and so on.
- **Draw/Use** a readily accessible **item** that requires no preparation, such as aiming or reading aloud.
- **Shove** another **character**.
- Use a quick, effortless, reduced version of an **action**, if the **Game Master** allows it.

#### Reactions

During someone else's **turn**, a **Character** can take only **Reactions**: responding to area *Attacks*, applied **Effects**, or other influences on themselves or their immediate surroundings. A **Reaction** must fit the same limits as a **Bonus Action**. The **Game Master** decides what a **Reaction** can accomplish, while **Players** can explain why a particular **action** should be possible.

**Reactions** should not replace existing mechanics. For example, a **Character** cannot use a **reaction** to dodge an incoming *attack*, because *dodging* is already represented by their **DR**.

##### Opportunity Attack

If a **Character** leaves another **Character's** *reach* on their own **turn**, the latter can spend a **reaction** to make an *opportunity attack*. The **Characters** are actively fighting, and trying to flee leaves one exposed to the other's strike.

### Flanking

A **Character** with enemies on opposite sides is *flanked*. All targeted *attacks* against them have **advantage**, because they must keep looking in different directions and dividing their attention.

## Calculations

These rules explain how to apply *modifiers* to **checks** and *damage*.

- Add the *modifiers* from every source relevant to the **action**. Add this total to **check** results and *damage*.
  - Use only <i><b>one</b> highest value</i> from each type of source.\
    A **Character** fighting with a sword who has both *"Martial Weapon Fighting — B (+2)"* and *"Sword Proficiency — A (+4)"* uses only the second **trait**, contributing `+4`.
- *Modifiers* that overlap in meaning do not stack.
- *Damage* and **check** results cannot be lower than 1.

### Basic Attack

Suppose we want to *attack* with a rapier using these stats:

- **Attribute**: *Agility* — *B* (+2)
- **Trait**: Fencing Weapon Proficiency — *D* (-2)
- **Item**: Rapier — *A* (+4), `1d8` *damage*

The *attack modifier* is the sum of the **attribute**, **trait**, and **item modifiers**: $(+2) + (-2) + (+4) = +4$. Add it both to the hit roll and to *damage*.

Suppose the `d20` rolls *14* and the enemy's **DR** is 16. Add the *attack modifier* to the roll and compare it with **DR**:

$$
14 + (+4) > 16
$$

The attack hits. Roll `1d8` *damage*. If it rolls 5, total *damage* is:

$$
5 + (+4) = 9
$$

> The **rank modifier** is added only for a **check**. If an **item** does not involve a **check**, as with armor, its **DR** bonus does not receive the *modifier*: that bonus is already included in the **item's** description.

### Check Difficulty

A **check's** passive *difficulty* is:

$$
10 + M_{attribute} + M_{ability}
$$

where $M_x$ is the *modifier* of the relevant **attribute** or **ability**.

For example, consider this **ability**:
*Mind Control* — *B* (+2)
Take control of another **Character**. They must pass a *Will* **check** or remain controlled for 1 **turn**. Costs 2 **exhaustion**, deals `1d6` *damage*, and uses the wielder's *Mind*.

If the attacker has *Mind A* (+4), their total *modifier* is $(+4) + (+2) = +6$.

If the *damage* die rolls 3, the **check difficulty** is $10 + (+6) = 16$. On a failure, the opponent takes $3 + (+6) = 9$ *damage*.

Some **abilities** can still deal half *damage* when the target passes the *difficulty check*.

### Critical Success

On an attacker's **critical success**, double the number of *damage dice*.
If the defender rolls a **critical success** on a *difficulty check* against an **ability** that normally deals half *damage* on a success, they take no *damage* at all.

### Enhancement Through Exhaustion

Some **abilities** and **actions** can be enhanced by spending **Exhaustion** above their base cost.

Each additional point of **Exhaustion** grants the following bonuses where applicable.

- `+1` to the *hit roll*.
- `+1` to the *difficulty* of the target's **check**.
- A bonus to final *damage* equal to the relevant **attribute modifier** (minimum `0`).

> The **Exhaustion** limit applies to the base cost and the points spent on enhancement combined.

## Rest

During a game or campaign, **Characters** need to rest. **Rest** fully restores their **resources**, but requires about 8 in-game hours of sleep. If **Characters** do not sleep or get too little sleep, the **Game Master** chooses appropriate penalties:

- incomplete **resource** recovery
- **exhaustion** equal to one *threshold step*
- **disadvantage** on *Mind* and *Agility checks*
- other consequences

## Flow of Play

### The Basic Cycle

The **Game Master** should begin each game with an introduction that brings the **Players** into the situation. For games spanning several sessions, this is also a chance to recap earlier events. Alternatively, ask one of the **Players** to explain what happened last time.

The **Players** then enter the opening **Scene**, and play follows a broad cycle:

- The **Players** take actions.
- Those actions receive a response.
- The **Players** move to the next **Scene**.
- The cycle continues until the **players** reach a final **Scene**.

The **Game Master** should prepare consequences for **Players'** actions and ways to restore tension if a **scene** begins to fall apart or lose momentum. Do not force the **Players** down one required path. Instead, understand what conflicts, threats, and opportunities their decisions might create.
At the end, the **Game Master** should offer closing words that sum up the adventure and possible future events, leaving the **Players** thinking about the *session* even after they leave.

> In *any* dispute, the **Game Master** has the final say.

### Session Zero

A *campaign* often begins with a *session zero*. The **Players** and **Game Master** meet to prepare for the game ahead. This is useful in many ways and strongly recommended in almost every case: it helps avoid misunderstandings and establish what everyone wants from the game. You can:

- explain the setting, how the world works, and related details if the **Game Master** has already prepared them
- if there is no setting yet, gather the **Players'** preferences and agree on a broad direction together, leaving the details for the **Game Master** to develop later
- discuss and establish the group's unwritten rules:
  - which subjects people dislike
  - who is comfortable roleplaying romance
  - each participant's roleplaying boundaries
  - changes and additions to the basic rules
- assign roles within the group of **Players**
- develop and create the **Players' Characters**
- play a short introduction focused on getting to know the world rather than completing objectives
  - you can even play brief introductory scenes or a first meeting between **characters** outside the first *session*, for example if the story assumes they already know one another

### Metagaming

In tabletop role-playing games, metagaming means _using out-of-game knowledge to make in-game decisions_.

Whether to allow it is your choice, but this system is ***strongly opposed to metagaming***. There are many ways for **characters** to communicate quickly without it. It also takes away excellent opportunities for roleplaying and tense narrative **scenes**, making **metagaming** a questionable choice.

### Progression

Unless you are playing a *one-shot*, you probably expect **Player Characters** to develop and change. The following guidelines are recommended. They are for both the **Game Master** and the **Players**, because the latter should set their **Characters'** direction of development, goals, and desired **abilities**.

| Type | Progression Guideline |
| ---- | --------------------- |
| **Attributes** | Changing these is not recommended except in very unusual circumstances. Most progression should come from the **Character's** other elements, while **attributes** serve as their foundation. |
| **Health** | As explained in the [health section](#progressive), increase *health* after serious encounters or training devoted to it. |
| **Traits** | One of the *main* ways to show progression. They can arise from anything from minor interactions to the consequences of difficult battles. They should reflect who the **Character** is at the moment, so even temporary **Traits** are possible. They represent both *positive* and *negative* aspects and should be a major focus of **Character** development. |
| **Abilities** | Another *main* way to show progression. They represent a **Character's** power and capabilities in more mechanical terms. Training, proficiency, and frequency of use all matter. **Abilities** show how actively and dynamically the **Character** develops through using their skills. |
| **Items** | The most frequently changing part of a **Character**. There is no fixed progression path, but **Players** should pay attention to equipment and look for rarer, better-quality, higher-**rank** gear. |

Special situations can radically change a hero and transform their aspects. Such **scenes** may be rare, which makes them more interesting. Use them to bring a **Character** to another level or send them in an entirely different direction.

> Most importantly: **progression does not have to be positive.**

---

# For the Player

## Character Creation

A **Player** begins by creating their **Character**. They need to decide who they want to be in the adventure and understand what they will be able to do in play. Discuss the whole creation process with the **Game Master** so that the **character** fits into the game.

### Concept

Start with a **character** concept and outline their desires, goals, and capabilities. These should fit the **Game Master's** setting.

### Backstory

Once the concept is approved, write a **Character** backstory that grounds it in the narrative. The level of detail depends on how your group shares responsibility. You can sketch the history and ask the **Game Master** to fill in the rest, or develop it yourself so that the **Game Master** only needs to make adjustments where necessary.

### Mechanics

Using your concept and the game's systems, work with the **Game Master** to define your **Character's** mechanics:

- **Attributes**
- **Traits**
- **Abilities**

### Equipment

Your **character** probably does not enter the game empty-handed, so consider what **inventory** they might have at the start of the *session*. As with the backstory, you can develop this yourself or leave it entirely to the **Game Master**.

## Roleplaying

Roleplaying your **character** is one of the game's most important elements. It matters everywhere, even in a **combat**-focused game. It adds drama, immersion, depth, meaning, and fun. Any interaction, confrontation, or brief exchange can become much more interesting when played in character.
If you worry that others will not join in, remember that someone has to take the first step past the awkwardness. Then everyone can gradually become comfortable not only rolling dice, but also playing their roles. After all, this is a ROLE-playing game.

A few techniques can make roleplaying easier:

- Decide what your **character's** voice sounds like, how it changes with the situation, and which intonations they use most.
- Consider their facial expressions and how they react to sadness, joy, irritation, and other feelings.
- Get a feel for your **character's** history. If it is short, imagine and develop small details.
- If it is particularly difficult, try speaking in the third person and describing what your **character** does from the outside.

---

# For the Game Master

## Supporting the Players

While preparing for a *session*, help your **Players** feel comfortable rather than overwhelmed by the amount of lore or mechanics. Make things easier without restricting their ambitions. Even if they want divine powers, let them start with a small part of those capabilities and offer a path toward developing the power they want. Different people approach different parts of the game in different ways. Look for an individual approach and make the environment around the game comfortable; uncomfortable situations can happen inside the game instead. However, do not go so far as to let **Players** disregard the agreed setting and tone. Someone may want a clown **Character** in your very dark fantasy world, but you can ask them to meet you halfway and adapt the concept together.

Also support the **players** during and between *sessions*: discuss what they like and dislike, explore subjects that interest them, and imagine their **characters'** futures together.

## Story

Preparing for a *session* will probably begin with inventing a story and **characters**. Planning and preparation can be long and demanding, but the result is worth it. Develop the setting, plots, and **characters** before starting. Consider their connections and possible plot developments, then write everything down and organize it for easy reference. You do not have to invent everything from scratch: adapt existing stories, worlds, or **characters** and develop them into your own game.
It is also strongly recommended to consider ***what kind*** of story you want to tell and how it could end. Do not leave the ending until the last moment. Outline the story's framework before play begins. However, avoid writing every detail in advance, because much of it may become irrelevant when the **players** take an unexpected path.
Be ready for your **Players** to do what you expect almost ***never***. This is normal, and an *excellent* opportunity to tell a truly unique story. Do not stubbornly force the **Players** to follow your vision. Let them weave their ideas into the game and guide it according to their decisions, rather than predetermined plot rails.

### Setting

Begin by describing your world's setting. Even when adapting an existing one, organize its rules and details in a format you understand. There are plenty of good resources on this subject online, so there is no reason to repeat them here.

### Storyline

Choose a storyline that will unfold within your setting. It does not have to be the plot of your *session*. In fact, it is often better to describe events taking place in the world: a war, the end of the world, a treasure hunt, or the rescue of a princess. Describe what has happened so you understand the situation the **Characters** enter. They do not need to participate directly in these events, but world and local events help the setting feel alive.

### Cast

Once you have the setting and storyline, describe the principal actors and their motivations. These can include both **Non-Player Characters** and **Player Characters**. Knowing their motivations and capabilities in advance makes it much easier to run the story and improvise during *sessions*.

### Locations

With the story's foundation ready, develop and describe locations where plot events might happen and the **Characters** might go. Knowing the locations and their connections to the plot makes it easy to add clues during play and greatly simplifies *session* preparation.

### Duration

Last, but not least, consider the story's duration. You may not know the exact number of *sessions*, but estimate how much you can play before you or the **players** become tired, and how many *sessions* the story needs. This helps establish the scope available or necessary. Limits can be frustrating, but they can also be useful and sometimes help creativity.

## Scenes

**Scenes** are sequences of game events needed to advance to the next stage of the adventure.

| Scene Type | Description |
| ---------- | ----------- |
| **Negotiation** | Events focus on **Character** relationships and exchanging information. |
| **Exploration** | Events focus on searching for **resources** and information while investigating the game **Space**. |
| **Combat** | Events focus on confrontation between **Characters**, with their *Health* at risk. |
| **Travel** | Events focus on movement and overcoming obstacles within the game **Space**. |
| **Stealth** | Events focus on moving through the game **Space** while avoiding detection. |
| **Interlude** | Events in which a **Player** participates only to a limited degree or watches as a spectator. |
| **Sandbox** | Events focus on free interaction with the game **Space**, **Characters**, and **Resources**. |

### Building Scenes

Every **scene** prepared by the **Game Master**, excluding situations the **Players** get themselves into, should include the following:

- **Description**\
  Every **scene** needs a description. You do not have to describe every inch, but you should establish the situation's distinctive features. The stale, heavy smell of a room with a dead body or the sharp, sweet smell of drink in a tavern sets the atmosphere. Vivid details that immerse the **players** and establish the mood should accompany the opening of every **scene**.
- **Sound**\
  Every **scene** has a sound. Ideally, it should change between **scenes**, and sometimes during a **scene**, to accompany and support the story.
- **Emotional Shift**\
  As in film, a **scene** with no change in emotion merely stretches time rather than adding enjoyment. This does not mean every **scene** needs drama or a plot twist. Strong shocks should alternate with quieter moments to keep the game lively. Put heartfelt conversations between difficult developments, and let your **players** relax and have fun between saving or destroying the world.
- **Heroic Moment**\
  Every **scene** should offer at least one **player** a chance to shine. It is difficult to create situations where everyone can do so at once, so give each **Character** that opportunity at least occasionally. Sometimes several **characters**, and ideally the whole group, should also have a chance to show teamwork.
- **Change**\
  A **scene** should always allow something to change through the **players'** actions or events they know about, such as a timer running out. The **scene** should develop and move the narrative forward.
- **Visual Accompaniment**\
  *Optional, but strongly recommended.*\
  Not every **scene** has a suitable image that captures it completely, but you can always find at least an abstract image with some connection to it. The **Players** can use it as a visual reference and fill in the rest from your description.

### Running Combat

**Combat** is an integral part of almost every tabletop RPG setting. It can take different forms and vary in frequency and pace; some concepts do not need it at all. Nevertheless, it is usually a central part of the experience. Managing it can be stressful and overwhelming. This section collects advice and approaches to help.

Most importantly, **Characters'** motivations, the world's rules, and **Players'** freedom continue to matter during **combat**. Starting a **fight** does not limit **actions** to a list of *attacks*. **Players** can still talk, deceive, interact with the environment, and invent unusual uses for their **Abilities**.

#### Objective

Before preparing a **fight**, consider what its participants *want* and what will *happen* if they get it. Bandits may want the cargo, guards may want to arrest intruders, and an animal may want to protect its young. These aims determine their actions, willingness to take risks, and reasons to stop fighting.
It is useful, though not mandatory, for the **Players** to have an *objective* other than killing their opponents: escape an encirclement, protect someone, delay pursuers, or reach a particular **item**. This gives them more decisions than choosing the next target to *attack*.

#### Environment

Putting the **Players** in an empty field does little to encourage creative thinking. Pay attention to the environment and let them interact with it. Heights, narrow passages, fragile supports, heavy **items**, light sources, and cover create possibilities beyond **abilities** and basic rules.
You do not need to invent a use for every detail or draw a complete map in advance. Understand the battlefield and describe it clearly. **Players** may notice an opportunity you missed. If their idea works within the world, let it succeed, even if it makes the prepared **fight** considerably easier.

#### Unusual Actions

Often, as **Game Master**, you will not fully understand a **Player's** declaration or intention. Always first clarify what they want to achieve and how. "Tip over the table" could mean crushing an opponent, creating cover, or blocking a passage. These are different **actions** with different consequences. Then assess whether the action is possible, how long it takes, and what prevents success. The table the **Player** wants to hide behind during an explosion might be old and nearly falling apart. Their **Character** would probably notice, so tell the **Player**. If it is not obvious, offer a *Mind check*: an immediate *Analyze* that does not cost a **bonus action**.

A successful clever maneuver should noticeably affect events. If a **Player** finds a way to block a shooter's sight, distract guards, or divide opponents, show the consequences. It might grant **Advantage**, force an enemy to reposition, or let the group avoid further fighting altogether. A colorful description alone does not make an **action** stronger: what matters is what the **Character** changed and why it helps.

#### Exhaustion

**Exhaustion** lets **Players** choose how much effort to invest in a problem. An enhanced **action** might end a **fight** immediately but leave the **Character** drained before the next threat. Keep this in mind when preparing an adventure: several encounters without rest can be much harder than one large **battle**. At the same time, not every **fight** should demand the **Characters'** maximum effort.

#### Improvised Abilities

Judge improvised **Abilities** against the **Character's** established capabilities and comparable **actions**. The clearer the connection between results and effort, the more meaningfully a **Player** can manage **Exhaustion**. Follow the agreed limits and describe reached *thresholds*: labored breathing, shaking hands, or fading concentration make the **Character's** condition tangible.

#### Enemy Behavior

Distinguish opponents through *behavior* as well as **attributes**. A cautious hunter waits for an opening, trained soldiers cover each other, and an enraged beast might charge the nearest threat. Reveal important features through descriptions and actions: a heavy tread, the crackling of an overloaded device, or a glance toward an escape route. *Examine/Analyze* can provide information useful for the next decision. **Players** need information to use their freedom.

Track how the situation develops. Opponents can retreat, change tactics, call for help, or negotiate. Fire spreads, a damaged support begins to sag, and the person the **Characters** are protecting gets closer to the exit. These changes should follow from events. If the **players** overcome a threat, let them benefit from their actions.

#### Improvised Combat

Sometimes, often, the **Players** leave the areas you prepared. Improvising narrative and social **scenes** is difficult but fairly understandable. When they find enemies and start a **fight**, however, improvising **combat** can be much harder.

An unexpected **fight** does not require stopping the game for detailed preparation. Establish each side's objectives, a few important features of the location, and reasons why the participants might stop fighting. Develop the remaining details as needed from what has already been described. Try not to invent balance during play: ideally, adapt stat blocks of **Characters** you already know.

#### "Boring" Combat

Some **fights** become routine and "boring" for you and your **Players**. You can still try to vary and rescue them. For example:

- **Change the Situation**\
  Fire reaches a powder store, unknown attackers suddenly break an alley wall, or the wagon on which the **fight** takes place approaches a cliff. New circumstances can force participants to move, change priorities, and seek other solutions. Ideally, these changes follow from existing events and give the **Players** a chance to react.
- **Change Enemy Behavior**\
  Even enemies can tire of trading ineffective blows. They might surround the **Characters**, retreat behind cover, take a hostage, or offer a truce. Consider what they know and how well they can coordinate.
- **Offer Another Way to End the Fight**\
  Opponents might begin arguing, their leader might show fear, or the passage they guard might no longer matter. Such details give the **Players** reasons to negotiate, intimidate, or leave. Make the opportunity noticeable and usable.
- **Highlight Available Actions**\
  Sometimes **players** simply cannot imagine alternatives. Remind them of environmental details through events: a blow loosens a support, wind extinguishes some torches, or a heavy door barely holds on its hinges. Help the **Players** see options while leaving decisions to them.
- **Give Events Personal Meaning**\
  An opponent might recognize a **Character**, address them by name, accuse them, or ask for help. Even a brief conversation can change the **fight's** mood and the group's relationship to its participants. Roleplaying does not end when initiative is rolled.
- **Increase the Pace**\
  Sometimes the problem is the long wait between **Turns**. Shorten descriptions of repeated *attacks*, prepare enemy **actions** in advance, and remind everyone whose turn is next. Reserve detail for moments when something actually changes.

#### Game Master vs Players

The most difficult boundary in planning **combat** is your position as an adversary. As **Game Master**, you control **Non-Player Characters** fighting **Player Characters**. You *must not* try to defeat the **Players** or force the **fight** toward the result *you* want. You are the game's *facilitator*: you *run* it. Aim to tell a good story and have an interesting, enjoyable time together. Your carefully developed enemies might lose to something ridiculous, or the **Players' Characters** might die through carelessness. This is all part of the *story*. Follow its flow and use its turns to make that story more compelling. Do not fear losing your **Characters** or killing **Player Characters**. Even if it happens less *dramatically* than you hoped, it can become a new chain of events or at least teach you and the **Players** something.

> Occasionally, adjusting an opponent's **HP** or *attack* values during play may be forgivable. **Game Masters** are human and cannot always balance everything perfectly. Still, try to avoid this and work from the established situation.

## Improvisation

Your **players** will probably behave differently from your expectations, placing you in situations you never prepared. The best advice is to stop "fighting the current" and let it guide you. Treat unusual **Player** actions as opportunities. You do not have to keep dragging them back to your plot rails; you can always lead them back by a longer route.

However, do not hesitate to give the **players** a hard time within the game if they become completely idle or act in ways that make no sense within the narrative.

## Balance and Damage

Balancing **combat** and *damage* is difficult, especially in a freeform system. The appendices will provide stat blocks for different elements and settings, but they cannot cover everything. Adapt balance from other systems or build on existing elements to create your own.

There are nevertheless some guidelines:

- **characters'** average *damage* should be less than *half* their average **HP**
- not every **fight** should be exhausting, dangerous, and long: **players** need opportunities to feel clever and prepared
- balance not only *damage* and stats, but also the amount of information that helps **players** understand the situation
- you, the **Game Master**, are not playing against the **Players**; you are telling a *story* in which **Non-Player Characters** fight **Player Characters**

The central idea remains: simplicity matters more than a rigid formula. *Damage* does more than subtract numbers from **HP**. It also shows how well a **Character** handled the situation. A good *attack* can deal more *damage*, break a defense, disarm an opponent, knock them down, or create **advantage** for an ally.

Encourage **players** to solve **combat** creatively: use the environment, talk, set traps, retreat, divide opponents, break equipment, or change the **conflict's** objective. If a **fight** becomes only an exchange of blows, *damage* still works, but the system offers less of its potential.

## Character Deaths

This is a personal subject, but one piece of advice is worth giving: do not make **characters** immortal like those in a bad television series. Every **character** should be able to die in some sense, or life loses its value in the **Players'** eyes. This applies to both *player* and *non-player characters*.

## Tools

These tools can help you prepare and run games:

- [Obsidian](https://obsidian.md/) — notes, campaign organization, databases, and session preparation.
- [Watabou's Procgen Arcana](https://watabou.github.io/) — generators for worlds, cities, dungeons, and locations.
- [Donjon](https://donjon.bin.sh/) — generators for names, encounters, treasure, maps, and other preparation materials.
- [Tabletop Audio](https://tabletopaudio.com/) — background music and soundboards.
- [Roll20](https://roll20.net/) — a virtual tabletop for maps, tokens, dice, **character** sheets, and remote play.
- [Dungeon Scrawl](https://app.dungeonscrawl.com/) — a web application for drawing dungeon maps.
- [Nortantis](https://jandjheydorn.com/nortantis) — an application for generating and creating world maps.

# Appendices

## [Appendix A. Example Collection](Examples/Examples.md)
## [Appendix B. Extensions](Extensions/Extensions.md)
