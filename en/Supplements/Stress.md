**Stress** is a mechanic for horror settings that represents a **Character's** psychological strain. It is based on [Barriers](Barriers.md) and introduces two concepts:

- **Mental Resilience (MR)** — a **barrier** representing the strength of a **Character's** mind. It cannot disappear and can recover, but can reach 0.
- **Stress** — a separate [damage type](Damage%20Types%20and%20Resistances.md) that harms only **MR**.

Maximum **MR** is determined by *Will rank*:

| Will Rank | Maximum MR | Average |
| --------- | ---------- | ------- |
| **F** | `1` | 1 |
| **E** | `1d10` | 6 |
| **D** | `2d10` | 11 |
| **C** | `3d10` | 17 |
| **B** | `4d10` | 22 |
| **A** | `5d10` | 28 |
| **S** | `6d10` | 33 |

**Stress** does not directly *damage* **HP**. It affects only **MR**, effectively a *second health track*. Depending on how much of this **MR barrier** remains, the **Character** is in one of four **conditions**:

| Name | Condition | Check Difficulty |
| ---- | --------- | ---------------- |
| **Calm** | $MR > 50\%$ of its maximum | - |
| **Tension** | $50\% \geq MR > 25\%$ of its maximum | 16 |
| **Fracture** | $25\% \geq MR > 0\%$ of its maximum | 18 |
| **Madness** | $MR = 0\%$ | 20 |

When entering a worse **condition**, the **Character** makes a *Will check*. On a failure, they suffer an *episode* and gain a **Trait**:

| `1d10` | *Tension* | *Fracture* | *Madness* |
| ------ | --------- | ---------- | --------- |
| **1** | **Timidity.** Tries to remain near an exit. Makes *Will checks* with **Disadvantage** near the source of their fear. | **Fear's Grip.** Cannot willingly approach the source of their fear. | **Panic.** In the presence of the source of fear, spends *movement* and **actions** fleeing. If escape is impossible, tries to hide and offers no resistance. |
| **2** | **Suspicion.** Hides their intentions and constantly looks for hidden meanings in others' words. | **Distrust.** Does not help others and cannot willingly accept help from other **characters**. | **Persecution.** After taking **Stress**, mistakes the nearest ally for an enemy or an impostor until the end of their next **turn** and tries to neutralize them by available means. |
| **3** | **Tremor.** Has **Disadvantage** on **actions** requiring precise hand movements. | **Poor Coordination.** Makes weapon *attacks* with **Disadvantage**. On a **critical failure**, drops the **item** being used. | **Unruly Body.** Cannot control bodily urges, possibly soiling themselves. After taking **Stress**, drops everything they are holding. Until the end of their next **turn**, cannot hold **items** or use **abilities** requiring precise movement. |
| **4** | **Habitual Ritual.** Performs a particular sequence before an important task. If skipped, the first **check** has **Disadvantage**. | **Ritual Dependence.** Every *attack* or **Ability** use additionally requires a **Bonus Action** for a personal ritual. | **Compulsive Repetition.** When reminded of the horror they experienced, spends all **actions** repeating a ritual. Continues until the reminder disappears or another **character** interrupts the ritual with an **Action**. |
| **5** | **Nightmares.** Needs additional time to gain a full **Rest**. | **Fear of Sleep.** Recovers only half their **resources** during **Rest**. | **Haunted Sleep.** Attempts to sleep bring back the horror and wake them. Without suitable help, gains no **resource** recovery from **Rest**. |
| **6** | **Absent-Mindedness.** Forgets the last words spoken to them, leaves small belongings behind, and loses their train of thought. | **Memory Gaps.** At the start of a dangerous **scene**, cannot use **Abilities** until spending an **Action** recalling the sequence of their techniques. | **Memory Breakdown.** A direct reminder of the experience makes learned techniques inaccessible: **Abilities** and training-related **Trait** bonuses are unavailable until the **scene** ends. |
| **7** | **Deceptive Senses.** *Perception checks* have **Disadvantage** in poor visibility or background noise. | **False Signals.** Periodically receives false information from the **Game Master** about sounds, movement, and the presence of creatures. Checking what they saw or heard requires a separate **Action**. | **Distorted Reality.** After taking **Stress**, perceives events in a distorted way until the **scene** ends. The **Game Master** replaces some information about threats, allies, and surroundings; the **character** believes it to be true. |
| **8** | **Irritability.** Reacts sharply to pressure and disagreement, making calm communication difficult. | **Short Temper.** After taking *damage*, must attack its source on their next **turn** if possible. Cannot willingly retreat or hide on that **turn**. | **Uncontrollable Rage.** After taking *damage*, must approach and attack the nearest creature until the end of their next **turn**. Does not distinguish allies from enemies, use defensive **actions**, or retreat. |
| **9** | **Detachment.** Responds weakly to others' feelings and avoids attachments and discussing the experience. | **Delayed Response.** Cannot take **Reactions** because events register too late. | **Disconnection.** Direct exposure to the source of the horror makes them stop acting. Cannot move or take **Actions**, **Bonus Actions**, or **Reactions** while the source remains within their perception. |
| **10** | **Searching for Signs.** Sees meaning in coincidences and tries to follow personal omens. | **Alien Instructions.** Encountering signs of the horror makes them spend their next **Action** carrying out an instruction they heard or "understood." | **Call from Beyond.** Encountering the source of the horror subjects their actions to an alien goal: opening a passage, destroying a protective symbol, approaching a creature, or completing a ritual. Cannot willingly act against this goal until it is achieved or their connection to the source is broken. |

> Gaining the same **Trait** strengthens it and can turn it into a more severe form.

These **Traits** are *examples for adaptation*. The **Game Master** can assign them directly from the circumstances, change their manifestations, expand the table, or use separate sets for different sources of **Stress**. Difficulties can be represented through **Disadvantage**, restrictions on individual **actions**, or roleplaying, depending on the desired mechanical detail.

Recovering **HP** does *not remove* these **Traits**. Removing them requires a separate *course of treatment*, through special mechanics such as hospitals or churches, or through narrative and socially roleplayed recovery. More severe **conditions** take longer to recover from.

> The consequences of this mechanic overlap substantially with [psychological injuries](Injuries.md), effectively replacing the mental **injury** portion of that mechanic.
