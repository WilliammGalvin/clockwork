---
slug: atomic-clocks
name: Atomic clocks
summary: Atoms divide time by their own steady radiation.
regulator: >-
  An atomic clock keeps time by counting radiation at the characteristic
  frequency of an atom. Each element absorbs and emits electromagnetic
  radiation at its own characteristic frequencies, and those resonances are
  inherently stable over time and space. The second is defined by the
  caesium 133 atom: its unperturbed ground state hyperfine transition
  frequency is exactly 9 192 631 770 Hz.
howItWorks: >-
  The clock exposes atoms to microwaves at the resonant frequency and counts
  the radiation absorbed and released. A particular frequency is converted
  into a time interval, and a count of cycles marks off seconds. In a
  caesium fountain clock, laser-cooled atoms are tossed upward and fall back
  through a microwave cavity, which lengthens the time they spend in
  resonance.
limits: >-
  Primary atomic standards are large, costly laboratory instruments, not
  wristwatches. Other kinds of atomic clock trade accuracy for size, cost
  and power: rubidium vapour clocks are more compact, lower in cost, and
  require less power. Atomic clocks also do not run forever once turned on.
  They run very accurately for limited periods, then need to be
  recalibrated or adjusted.
example:
  name: NIST-F1 caesium fountain clock
  text: >-
    NIST-F1 is NIST's first caesium clock to operate on the fountain
    principle. As of January 2002 it was NIST's latest primary caesium
    standard, capable of keeping time to about 30 billionths of a second per
    year. It is the 8th of a series of caesium clocks built by NIST.
  sourceUrl: https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-atomic-age-time
history:
  - date: '1949'
    text: NIST builds the first atomic clock, based on ammonia.
    sourceUrl: https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-atomic-age-time
  - date: '1955'
    text: >-
      The first practical caesium atomic frequency standard is built at the
      National Physical Laboratory in England.
    sourceUrl: https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-atomic-age-time
  - date: '1967'
    text: >-
      The caesium atom's natural frequency is formally recognised as the new
      international unit of time, replacing the second defined in terms of
      the Earth's motions.
    sourceUrl: https://www.nist.gov/pml/time-and-frequency-division/popular-links/walk-through-time/walk-through-time-atomic-age-time
  - date: '1967'
    text: >-
      The second is defined as the duration of 9 192 631 770 periods of the
      radiation corresponding to the transition between the two hyperfine
      levels of the ground state of the caesium 133 atom.
    sourceUrl: https://www.nist.gov/pml/special-publication-330/sp-330-section-2
imageAlt: >-
  NIST-F2 caesium fountain atomic clock in its laboratory, with two NIST physicists beside the apparatus.
imageCredit: "Image: NIST-F2 atomic clock. Credit: NIST, public domain."
imageLicenceUrl: https://creativecommons.org/publicdomain/mark/1.0/
imageSourceUrl: https://www.nist.gov/image/f2atomicclockjpg
seeAlso:
  - quartz-clocks
---

## Receiving atomic time is not generating it

Some clocks and watches are sold as atomic clocks. NIST is plain about
this. An atomic clock has an atomic oscillator inside, such as a caesium
or rubidium oscillator. A radio controlled clock has a radio inside,
which receives a signal that comes from a place where an atomic clock is
located.

A radio controlled clock decodes the signal and synchronises its own
clock to it. Between synchronisations it keeps time using its own quartz
crystal oscillator. If the signal is not being received, it is just a
regular quartz clock, and its accuracy depends on the quality of the
quartz crystal.

GPS time works the same way at one remove. Each GPS satellite carries
multiple atomic clocks, synchronised daily with atomic clocks on the
ground and with each other. The satellites broadcast their positions
along with the time they broadcast that position, and a receiver uses
the signals to fix its own position and time. The receiver still does not
generate atomic time. It receives it.
