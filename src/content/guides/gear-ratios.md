---
slug: gear-ratios
title: "Gear ratios: how tooth counts set the speed of every wheel"
summary: A wheel driving a pinion multiplies speed by its teeth divided by the pinion leaves. This guide works the canonical train from barrel to escape wheel, shows why four stages share the multiplication, and how to check a train in the simulator.
order: 1
sources:
  - label: A practical course in horology (horology textbook)
    url: https://myretrowatches.co.uk/wp-content/uploads/2025/03/A-practical-course-in-horology-.pdf
    kind: primary
  - label: Décalibre, The gear train
    url: https://decalibre.com/mouvement/train-engrenages?lang=en
    kind: horology-reference
  - label: Décalibre, Gear ratios and frequency
    url: https://decalibre.com/labo/rapports-engrenages?lang=en
    kind: horology-reference
  - label: University of California San Diego, MAE 3 gear ratios
    url: https://mae3.eng.ucsd.edu/machine-design/gear-ratios
    kind: engineering-reference
  - label: BBC Bitesize, How gears transmit motion
    url: https://www.bbc.co.uk/bitesize/topics/znsks82/articles/zqgdywx
    kind: engineering-reference
seeAlso:
  - mainspring-barrel
  - centre-wheel
  - third-wheel
  - fourth-wheel
  - going-train
  - escape-wheel
---

A watch train is a counting exercise before it is anything else. The
[mainspring barrel](/learn/parts/mainspring-barrel/) turns slowly and
pushes hard. The [escape wheel](/learn/parts/escape-wheel/) turns fast
and pushes back only in small steps. The tooth counts between them
decide how the slow push becomes a fast count. This guide uses the
canonical train modelled in the simulator, so every number below can
be checked on its part page.

## What does one pair of gears do to the speed?

Two words do most of the work. A **wheel** is the large gear with
many teeth. A **pinion** is the small gear it drives, and its teeth
are called **leaves**. In a watch train the wheel and pinion sit on
the same shaft, called an arbor, and turn together. The wheel of one
stage drives the pinion of the next.

When a wheel makes one full turn, every tooth on it passes the
pinion. The pinion must turn once for each group of leaves it has.
So the speed multiplication at one mesh is simply:

**Ratio = teeth on the driving wheel ÷ leaves on the driven pinion**

Take the first mesh of the canonical train. The barrel great wheel
has 84 teeth and drives the centre pinion, which has 12 leaves.
84 ÷ 12 = 7, so the centre arbor turns seven times for each barrel
turn. The [centre wheel page](/learn/parts/centre-wheel/) works the
same sum.

<figure>
<svg viewBox="0 0 360 230" width="360" height="230" aria-hidden="true" focusable="false" style="display:block;max-width:100%;height:auto">
<circle cx="105" cy="105" r="80" style="stroke:var(--brass)" fill="none" stroke-width="2"/>
<circle cx="105" cy="105" r="6" style="stroke:var(--muted)" fill="none" stroke-width="2"/>
<path d="M105 105 L105 25" style="stroke:var(--muted)" stroke-width="1.5"/>
<circle cx="195" cy="105" r="10" style="stroke:var(--brass)" fill="none" stroke-width="2"/>
<circle cx="195" cy="105" r="3" style="stroke:var(--muted)" fill="none" stroke-width="1.5"/>
<path d="M185 105 L205 105" style="stroke:var(--muted)" stroke-width="1.5"/>
<text x="105" y="215" text-anchor="middle" style="fill:var(--text)" font-size="13">Centre wheel · 80 teeth</text>
<text x="235" y="100" style="fill:var(--text)" font-size="13">Third pinion</text>
<text x="235" y="118" style="fill:var(--text)" font-size="13">10 leaves</text>
<text x="105" y="60" text-anchor="middle" style="fill:var(--muted)" font-size="13">80 ÷ 10 = 8</text>
</svg>
<figcaption>One mesh, drawn to relative size. The centre wheel makes one turn while the third pinion makes eight. The table below gives the same sums for every mesh.</figcaption>
</figure>

The teeth that mesh must be the same size, or they cannot pass each
other. Watchmakers call that shared size the module. Because mating
teeth share one module, the distance between the two arbors is the
sum of the two pitch radii, and each pitch radius is the module
times the tooth count divided by two. The key numbers on each part
page list the module and pitch radii for the canonical train, so the
mesh distances in the simulator follow from the same counts.

## Why do watch trains look like 84/12, 80/10, 60/8 and 120/10?

Those four steps are the canonical train in this simulator. The
barrel turns once in about seven hours. The escape wheel turns once
in five seconds. One mesh cannot span that gap: a single pair
driving a 12-leaf pinion at a factor of 5,040 would need a wheel of
60,480 teeth, by the same division run backwards. So four stages
share the multiplication, and stage ratios multiply together.

| Mesh | Driving wheel | Driven pinion | Ratio | Driven arbor |
| --- | --- | --- | --- | --- |
| Barrel to centre | Great wheel, 84 teeth | Centre pinion, 12 leaves | 84 ÷ 12 = 7 | [Centre wheel](/learn/parts/centre-wheel/): 1 turn per hour |
| Centre to third | Centre wheel, 80 teeth | Third pinion, 10 leaves | 80 ÷ 10 = 8 | [Third wheel](/learn/parts/third-wheel/): 7.5 minutes per turn |
| Third to fourth | Third wheel, 60 teeth | Fourth pinion, 8 leaves | 60 ÷ 8 = 7.5 | [Fourth wheel](/learn/parts/fourth-wheel/): 60 seconds per turn |
| Fourth to escape | Fourth wheel, 120 teeth | Escape pinion, 10 leaves | 120 ÷ 10 = 12 | [Escape wheel](/learn/parts/escape-wheel/): 5 seconds per turn |

Overall, barrel to escape wheel: 7 × 8 × 7.5 × 12 = 5,040. Overall,
centre to escape wheel: 8 × 7.5 × 12 = 720. The
[going train page](/learn/parts/going-train/) states the same chain
as a whole.

<figure>
<svg viewBox="0 0 720 210" width="720" height="210" aria-hidden="true" focusable="false" style="display:block;max-width:100%;height:auto">
<circle cx="72" cy="78" r="42" style="stroke:var(--brass)" fill="none" stroke-width="2"/>
<circle cx="216" cy="78" r="40" style="stroke:var(--brass)" fill="none" stroke-width="2"/>
<circle cx="360" cy="78" r="30" style="stroke:var(--brass)" fill="none" stroke-width="2"/>
<circle cx="504" cy="78" r="52" style="stroke:var(--brass)" fill="none" stroke-width="2"/>
<circle cx="648" cy="78" r="9" style="stroke:var(--brass)" fill="none" stroke-width="2"/>
<path d="M122 78 L162 78" style="stroke:var(--muted)" stroke-width="2"/>
<path d="M264 78 L322 78" style="stroke:var(--muted)" stroke-width="2"/>
<path d="M398 78 L442 78" style="stroke:var(--muted)" stroke-width="2"/>
<path d="M564 78 L632 78" style="stroke:var(--muted)" stroke-width="2"/>
<text x="144" y="66" text-anchor="middle" style="fill:var(--muted)" font-size="13">7×</text>
<text x="293" y="66" text-anchor="middle" style="fill:var(--muted)" font-size="13">8×</text>
<text x="420" y="66" text-anchor="middle" style="fill:var(--muted)" font-size="13">7.5×</text>
<text x="598" y="66" text-anchor="middle" style="fill:var(--muted)" font-size="13">12×</text>
<text x="72" y="150" text-anchor="middle" style="fill:var(--text)" font-size="13">Barrel</text>
<text x="72" y="168" text-anchor="middle" style="fill:var(--muted)" font-size="12">84 teeth · 7 hours</text>
<text x="216" y="150" text-anchor="middle" style="fill:var(--text)" font-size="13">Centre</text>
<text x="216" y="168" text-anchor="middle" style="fill:var(--muted)" font-size="12">80 teeth · 1 hour</text>
<text x="360" y="150" text-anchor="middle" style="fill:var(--text)" font-size="13">Third</text>
<text x="360" y="168" text-anchor="middle" style="fill:var(--muted)" font-size="12">60 teeth · 7.5 minutes</text>
<text x="504" y="150" text-anchor="middle" style="fill:var(--text)" font-size="13">Fourth</text>
<text x="504" y="168" text-anchor="middle" style="fill:var(--muted)" font-size="12">120 teeth · 60 seconds</text>
<text x="648" y="150" text-anchor="middle" style="fill:var(--text)" font-size="13">Escape</text>
<text x="648" y="168" text-anchor="middle" style="fill:var(--muted)" font-size="12">15 teeth · 5 seconds</text>
</svg>
<figcaption>The canonical chain from barrel to escape wheel. Circle sizes follow wheel tooth counts. Each arrow is one mesh, labelled with its multiplication. The escape pinion, 10 leaves, sits on the escape arbor and is driven by the fourth wheel.</figcaption>
</figure>

Notice the shape of the steps. Each stage multiplies by roughly
seven to twelve. A ratio need not be a whole number: 60 ÷ 8 = 7.5
is the standing example. Other movements choose other counts in the
same territory, and a train built for a faster beat keeps the fourth
wheel at one turn per minute by changing the last mesh or the escape
wheel teeth. The hand rates fix the centre and fourth wheels. The
work of reaching them divides the remaining multiplication across
the stages.

## What happens to the direction at each mesh?

At each external mesh the driven gear turns the opposite way to the
driver. One reversal per mesh. The canonical train has four meshes,
so the escape wheel ends up turning the same way as the barrel. Seen
from the same side, the senses run: barrel one way, centre the
other, third the same as the barrel, fourth the other way, escape
the same as the barrel again.

An idler gear is a single gear placed between two others. It
reverses the output sense once more, so driver and output turn the
same way. Its tooth count does not enter the overall ratio: it is
driven in the first mesh and drives in the second, and the count
cancels. Idlers are for direction and for bridging a distance, not
for changing the multiplication.

## What does multiplying the speed cost?

Power is torque multiplied by speed. Gears create no power, so what
a train gains in speed it loses in torque, apart from what friction
takes at each mesh and pivot. Each stage divides the torque by its
ratio, in the ideal case. By the same sums as the table, the torque
at the centre arbor is the barrel torque divided by 7. At the escape
wheel it is the barrel torque divided by 5,040, and slightly less
again once friction is counted.

That is why the escape wheel is fast and weak. It turns 720 times
for each centre turn, and the small torque left is enough only to
nudge the pallet fork from beat to beat. The strength stays at the
barrel end, where the spring pushes. The speed collects at the far
end, where the counting happens.

## How do you calculate a whole train?

Start from an arbor whose speed you know. The centre wheel carries
the minute hand, so it makes one turn per hour. Multiply stage by
stage:

| Arbor | Working | Turns per hour | Period per turn |
| --- | --- | --- | --- |
| Centre wheel | Known: minute hand | 1 | 1 hour |
| Third wheel | 1 × 8 | 8 | 7.5 minutes |
| Fourth wheel | 8 × 7.5 | 60 | 60 seconds |
| Escape wheel | 60 × 12 | 720 | 5 seconds |

The fourth wheel at 60 turns per hour is the standing check. Any
watch whose fourth wheel carries the seconds hand must come out at
exactly that figure. If your sum gives 59 or 61, a tooth has been
counted wrong.

Beats take one more step. The escape wheel advances half a tooth
per beat, so each of its 15 teeth accounts for two beats per turn.
One turn is 15 × 2 = 30 beats. At 720 turns per hour that is
720 × 30 = 21,600 beats per hour, or 6 beats per second. Worked
backwards from the barrel: one barrel turn takes about seven hours,
during which the escape wheel makes 5,040 turns and
5,040 × 30 = 151,200 beats. The balance, not the spring, sets
that pace. The train counts the beats into hours and minutes.

## How do you check a train in the simulator?

Load the example train and select each wheel in turn. The inspector
shows an implied period and the canonical period side by side. On
the canonical train they agree: barrel about 7 hours, centre 1 hour,
third 7.5 minutes, fourth 60 seconds, escape 5 seconds.

Then swap one wheel for a spare of the same module with a different
tooth count. It still meshes and runs, but the periods move, and the
inspector says by how much. That is the table above happening live:
change the driver teeth and every arbor downstream changes speed by
the same proportion.

## Which shortcuts mislead?

**A bigger wheel gives more power.** It does not. The driving wheel
count sets the speed multiplication, and the torque divides by the
same factor. A bigger driving wheel feeding the same pinion turns
the pinion faster with less torque. Power stays what the spring
gives, less friction.

**More teeth means slower.** Only half of that is true. More teeth
on the driving wheel speed the driven pinion up, because more teeth
pass it per turn. More leaves on the driven pinion slow it down,
because each turn now needs more teeth to complete. The division
decides, not the size alone. Read every mesh as driver over driven.

**An extra gear between two others changes the ratio.** A single
idler does not. The output turns the same speed as a direct mesh
would give. Only the direction changes.

The sources below cover the ratio rule, the direction reversals, the
torque trade and the beat count. The tooth counts themselves come
from the canonical train on the linked part pages.
