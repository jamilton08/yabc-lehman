---
version: 1.0
---

# The distributive property

Four coworkers each order a \$9 sandwich and a \$3 drink. What is the bill?

You could add first: each person spends $9 + 3 = 12$, and $4 \times 12 = 48$. Or you could multiply first: four sandwiches cost $4 \times 9 = 36$, four drinks cost $4 \times 3 = 12$, and $36 + 12 = 48$. Same \$48 either way.

That second way has a name: the **distributive property**. In algebra it is how you open up parentheses, and most real equations can't be solved without it. This lesson goes from the idea, to the arrows, to negatives, to solving equations and word problems on the step calculator.

> [!KEY] The whole lesson in one line
> **The number outside multiplies every term inside.**
> $$a(b + c) = ab + ac \qquad\qquad a(b - c) = ab - ac$$

## Two ways to count the same thing

Three bags each hold 2 apples and 5 oranges. Count by **bags**: $3 \times (2 + 5) = 3 \times 7 = 21$ pieces of fruit. Count by **kind**: $3 \times 2 = 6$ apples and $3 \times 5 = 15$ oranges, $6 + 15 = 21$. It has to come out the same. It's the same fruit.

A rectangle shows the same thing. A rectangle 3 tall and $2 + 5$ wide has area $3(2 + 5)$. Cut it where the 2 meets the 5 and you get two smaller rectangles, $3 \cdot 2$ and $3 \cdot 5$. Nothing was added or lost, so

$$
3(2 + 5) = 3 \cdot 2 + 3 \cdot 5
$$

Drag the sliders and watch it hold for every rectangle. Then try the **With x** tab: the width doesn't have to be a number you know.

```embed
area-model.html
height: 760
caption: The area model. Open it full size from the Area model tab.
```

> [!TRY] In the explorer
> 1. Make $4(3 + 5)$. Is $4 \cdot 3 + 4 \cdot 5$ the same as $4 \cdot 8$?
> 2. On **With x**, set it to $3(x + 4)$ and slide $x$ around. Do $3(x + 4)$ and $3x + 12$ ever disagree?
> 3. On **Take away**, try $5(9 - 2)$. Which piece got taken away, and how big is it?

## Draw the arrows

> [!STEPS] Distributing, every time
> 1. Draw an arrow from the outside number to **each** term inside the parentheses.
> 2. Multiply along each arrow. The sign in front of a term goes with it.
> 3. Write the products in order. That's the answer.

$$
\begin{aligned}
4(x + 3) &= 4 \cdot x + 4 \cdot 3 \\
&= 4x + 12
\end{aligned}
$$

A few more, same three steps:

| Expression | Arrows | Answer |
|---|---|---|
| $5(2x - 1)$ | $5 \cdot 2x$ and $5 \cdot (-1)$ | $10x - 5$ |
| $(x + 6) \cdot 3$ | $3 \cdot x$ and $3 \cdot 6$ — a number on the right works the same | $3x + 18$ |
| $2(a + b)$ | $2 \cdot a$ and $2 \cdot b$ — letters work too | $2a + 2b$ |
| $7(2 + 3x)$ | $7 \cdot 2$ and $7 \cdot 3x$ | $14 + 21x$ |

> [!WARNING] The number-one mistake
> $4(x + 3)$ is **not** $4x + 3$. The 4 multiplies **every** term inside, the 3 too. Back at the sandwich shop, $4x + 3$ means four sandwiches and one drink.

> [!NOTE] What it doesn't do
> The distributive property works across **+ and −**. In $5(2x)$ nothing is being added, so there's nothing to distribute: $5(2x) = 10x$. Not $10 \cdot 5x$.

Here is a drill that gives you as many problems as you want. Tap each term the outside number hits, type each product, and it checks every one. Nothing in the drill is recorded, so use it until it's automatic. It's also in the [Distribute it drill](distribute-drill.html) tab.

```embed
distribute-drill.html
height: 720
caption: Five in a row on a level earns its star.
```

### Checkpoint 1

Type answers like `6x + 12`. Order and spaces don't matter (`12 + 6x` is fine), but no parentheses: the answer is the opened-up version.

```quiz
title: Checkpoint 1 — open the parentheses

1. Expand $6(x + 2)$.
   = $6x + 12$
   > $6 \cdot x = 6x$ and $6 \cdot 2 = 12$.

2. Expand $3(4x - 5)$.
   = $12x - 15$
   > $3 \cdot 4x = 12x$ and $3 \cdot (-5) = -15$.

3. Expand $(x + 9) \cdot 2$.
   = $2x + 18$
   > The 2 is on the right, but it still multiplies both terms.

4. Expand $7(2 + 3x)$.
   = $14 + 21x$
   > $7 \cdot 2 = 14$ and $7 \cdot 3x = 21x$. Writing it $21x + 14$ is fine too.

5. Which one equals $5(x + 4)$?
   - [ ] $5x + 4$
   - [x] $5x + 20$
   - [ ] $x + 20$
   - [ ] $5x + 9$
   > The 5 hits both terms: $5x + 20$. $5x + 4$ is the classic mistake — the 4 never got multiplied.

6. Which one is **wrong**?
   - [ ] $2(a + b) = 2a + 2b$
   - [ ] $10(x - 1) = 10x - 10$
   - [x] $5(2 \cdot x) = 10 \cdot 5x$
   - [ ] $(3 + x) \cdot 4 = 12 + 4x$
   > $5(2 \cdot x)$ has no $+$ or $-$ inside, so there's nothing to distribute. It's just $10x$.
```

## A negative on the outside

When the outside number is negative, every product needs a sign. Two rules cover every case:

| Multiply | Get | Example |
|---|---|---|
| same signs ($+ \cdot +$ or $- \cdot -$) | **positive** | $3 \cdot 4 = 12$, $\ (-3)(-4) = 12$ |
| different signs ($+ \cdot -$ or $- \cdot +$) | **negative** | $3 \cdot (-4) = -12$, $\ (-3) \cdot 4 = -12$ |

The outside number is $-3$, **sign included**, and its arrows hit $x$ and $-4$:

$$
\begin{aligned}
-3(x - 4) &= (-3)(x) + (-3)(-4) \\
&= -3x + 12
\end{aligned}
$$

> [!DEFINITION] The invisible −1
> A minus sign in front of parentheses means $-1$ is outside:
> $$-(x - 7) = -1(x - 7) = -x + 7$$
> **Every sign inside flips.**

> [!WARNING] Subtracting a group
> In $10 - 2(x + 3)$ the outside number is $-2$, not $2$. And you can't do $10 - 2$ first: multiplying comes before subtracting.
> $$10 - 2(x + 3) = 10 - 2x - 6 = 4 - 2x$$
> The common wrong answer is $10 - 2x + 6$. The minus has to reach the 3 as well.

The drill's levels 3 and 4 are all negatives. Get a star on both before you go on.

### Checkpoint 2

```quiz
title: Checkpoint 2 — negatives

1. Expand $-2(x + 5)$.
   = $-2x - 10$
   > $-2 \cdot x = -2x$ and $-2 \cdot 5 = -10$.

2. Expand $-4(3x - 1)$.
   = $-12x + 4$
   > $-4 \cdot 3x = -12x$, and $-4 \cdot (-1) = +4$: negative times negative is positive.

3. Expand $-(x - 8)$.
   = $-x + 8$
   > The invisible $-1$ flips both signs. $8 - x$ is the same answer.

4. Dana wrote $-5(x - 2) = -5x - 10$. What went wrong?
   - [ ] She should have done $x - 2$ first.
   - [x] $-5 \cdot (-2)$ is $+10$, not $-10$.
   - [ ] The $-5$ only multiplies the $x$.
   - [ ] Nothing — it's right.
   > Negative times negative is positive: $-5(x - 2) = -5x + 10$.

5. [2 pts] Expand and simplify $12 - 3(x + 2)$.
   = $6 - 3x$
   > The outside number is $-3$: $12 - 3x - 6$. Then $12 - 6 = 6$, so $6 - 3x$ (or $-3x + 6$).
```

## Distribute, then combine like terms

**Like terms** have the same letter part: $3x$ and $-5x$ are like terms, and so are $8$ and $-2$. But $3x$ and $3$ are not. After you distribute, combine whatever like terms you can.

$$
\begin{aligned}
4(x + 2) + 3x &= 4x + 8 + 3x \\
&= 7x + 8
\end{aligned}
$$

Two groups? Distribute each one, sign included, then combine:

$$
\begin{aligned}
2(3x - 1) - 4(x + 5) &= 6x - 2 - 4x - 20 \\
&= 2x - 22
\end{aligned}
$$

> [!TIP] One step at a time
> Distribute **every** set of parentheses first and write everything out. Then find the like terms and combine. Doing both at once is where signs get lost.

The outside can even be a variable: $x(x + 5) = x \cdot x + x \cdot 5 = x^2 + 5x$. That's the last level of the drill.

### Checkpoint 3

```quiz
title: Checkpoint 3 — distribute, then combine
points: 2

1. Simplify $5(x + 3) + 2x$.
   = $7x + 15$
   > $5x + 15 + 2x = 7x + 15$.

2. Simplify $3(2x - 4) + 10$.
   = $6x - 2$
   > $6x - 12 + 10 = 6x - 2$.

3. Simplify $2(x + 1) + 3(x - 4)$.
   = $5x - 10$
   > $2x + 2 + 3x - 12 = 5x - 10$.

4. Simplify $4(2x - 3) - 2(x - 5)$.
   = $6x - 2$
   > $8x - 12 - 2x + 10$. The $-2$ times $-5$ is $+10$. Then $8x - 2x = 6x$ and $-12 + 10 = -2$: $6x - 2$.

5. [1 pt] Stretch: simplify $x(x + 5)$. Type $x^2$ as `x^2`.
   = $x^2 + 5x$
   > $x \cdot x = x^2$ and $x \cdot 5 = 5x$.
```

## Mental math: it works on plain numbers too

Splitting a number makes hard multiplication easy. That's the distributive property, and cashiers and contractors use it all day.

$$
\begin{aligned}
7 \times 98 &= 7(100 - 2) = 700 - 14 = 686 \\
6 \times 45 &= 6(40 + 5) = 240 + 30 = 270 \\
4 \times \$2.99 &= 4(3 - 0.01) = 12 - 0.04 = \$11.96
\end{aligned}
$$

Two ways to split: **break it up** ($45 = 40 + 5$) or **round and fix** ($98 = 100 - 2$). Pick the one with friendlier numbers. The **Mental math** tab of the [area model](area-model.html) shows both for any problem you type in.

### Checkpoint 4

```quiz
title: Checkpoint 4 — mental math

1. $8 \times 105 = 8(100 + 5) =$ ?
   = 840
   > $800 + 40 = 840$.

2. $5 \times 99 = 5(100 - 1) =$ ?
   = 495
   > $500 - 5 = 495$.

3. You buy 3 phone cases at \$19.95 each. Use $3(20 - 0.05)$. What is the total, in dollars?
   = 59.85
   > $60 - 0.15 = 59.85$.

4. Which split makes $6 \times 48$ easiest?
   - [x] $6(50 - 2)$
   - [ ] $6(4 + 8)$
   - [ ] $6 + 48$
   - [ ] $6(40 - 8)$
   > $300 - 12 = 288$. $4 + 8$ is 12, not 48 — you can't pull the digits apart. And $40 - 8$ is 32.
```

## Solving equations with parentheses

When an equation has parentheses, you have two ways in. Both are right:

| | Distribute first | Detach first |
|---|---|---|
| start | $3(x + 4) = 21$ | $3(x + 4) = 21$ |
| move 1 | $3x + 12 = 21$ — distribute the 3 | $x + 4 = 7$ — divide both sides by 3 |
| move 2 | $3x = 9$ — subtract 12 | $x = 3$ — subtract 4 |
| move 3 | $x = 3$ — divide by 3 | |

Detaching first is shorter **only when the parentheses are the whole side**. In $4(x - 2) + 3x = 34$ the 4 does not multiply the $3x$, so dividing by 4 would mean dividing every term. Distribute instead:

$$
\begin{aligned}
4(x - 2) + 3x &= 34 \\
4x - 8 + 3x &= 34 && \text{distribute the 4} \\
7x - 8 &= 34 && \text{combine like terms} \\
7x &= 42 && \text{add 8 to both sides} \\
x &= 6 && \text{divide both sides by 7}
\end{aligned}
$$

Check it: $4(6 - 2) + 3(6) = 16 + 18 = 34$. ✓

> [!STEPS] Solving with parentheses
> 1. **Distribute** every set of parentheses. Watch the signs.
> 2. **Combine** like terms on each side.
> 3. **Move** terms so $x$ is on one side and the numbers are on the other.
> 4. **Detach** the coefficient.
> 5. **Check** by putting your answer back into the original equation.

**On the step calculator:** terms inside parentheses are locked until you open them. Tap the number in front of the parentheses and pick **Distribute** (or **Detach**), or press the **Distribute** button. **Combine** merges like terms. Every move goes on your tape, and the tape goes into your result file. A hint caps that problem at half credit. Solving in par $+1$ moves or fewer with no hint earns full credit.

### Warm-up — locked or free?

Before you solve, read the equation. Tap to pick, tap again to un-pick, then **Check**. You get two checks per problem.

```calc
title: Warm-up — locked or free?
points: 1

1. spot movable: 2(x + 5) - 3 = 11
   > −3 and 11 can move. The x and the 5 are locked inside the parentheses until you distribute the 2.
2. spot movable: 4 + 3(x - 1) = 2x + 9
   > 4, 2x and 9 can move. The x and the −1 are locked inside.
3. spot constants: 6(x - 1) + 4 = 22
   > −1, +4 and 22. The −1 is still a constant. It's just locked inside the parentheses for now.
4. spot x-terms: 5(2x + 1) = 3x - 4
   > 2x (inside the parentheses) and 3x.
```

### Assigned work A — distribute, then solve

```calc
title: Assigned work A — distribute, then solve
points: 2

1. 3(x + 4) = 21
   > Distribute (3x + 12 = 21) or detach the 3 first (x + 4 = 7). Either way, x = 3.
2. 5(x - 2) = 30
   > 5x − 10 = 30, so 5x = 40 and x = 8.
3. 2(3x + 1) = 26
   > 6x + 2 = 26, so 6x = 24 and x = 4.
4. -2(x - 5) = 16
   > The outside number is −2: −2x + 10 = 16. Then −2x = 6, so x = −3.
5. 4(x - 2) + 3x = 34
   > Detaching the 4 won't work — it doesn't multiply the 3x. Distribute, combine to 7x − 8 = 34, and x = 6.
6. 6 - 2(x - 1) = 14
   > The outside number is −2: 6 − 2x + 2 = 14. Combine: 8 − 2x = 14, so −2x = 6 and x = −3.
```

### Assigned work B — parentheses on both sides

Now you key in every move yourself (the **Distribute** and **Combine** buttons still work). Two of these end in a surprise: the $x$'s cancel out.

> [!NOTE] When the x's disappear
> $6x + 3 = 6x + 10$: subtract $6x$ and you're left with $3 = 10$. That's never true, so there is **no solution**.
> $6x - 8 = 6x - 8$: both sides are identical, so **every number** is a solution.
> The calculator asks you which one it is.

```calc
title: Assigned work B — parentheses on both sides
moves: type
points: 2

1. 2(x + 3) = 4(x - 1)
   > 2x + 6 = 4x − 4. Move the 2x (the smaller one): 6 = 2x − 4, then 10 = 2x, so x = 5.
2. 7(x - 2) = 3(x + 6)
   > 7x − 14 = 3x + 18 → 4x − 14 = 18 → 4x = 32 → x = 8.
3. 5(2x - 1) - 3(x + 4) = 4
   > 10x − 5 − 3x − 12 = 4. Combine: 7x − 17 = 4, so 7x = 21 and x = 3.
4. -3(2x - 5) = 4x - 5
   > −6x + 15 = 4x − 5. Move the −6x: 15 = 10x − 5 → 20 = 10x → x = 2.
5. -4(3 - x) = 2x + 6
   > −12 + 4x = 2x + 6 → 2x − 12 = 6 → 2x = 18 → x = 9.
6. 3(2x + 1) = 2(3x + 5)
   > 6x + 3 = 6x + 10. The x's cancel and you're left with 3 = 10 — never true. No solution.
7. 2(3x - 4) = 6x - 8
   > 6x − 8 = 6x − 8. Both sides are the same, so every number works.
```

### Assigned work C — stories

Each story is already written as an equation for you. Read the story, find where the parentheses come from, then solve.

```calc
title: Assigned work C — stories
points: 2

1. 3(x + 4) = 57
   ? Three friends each buy a movie ticket for x dollars and a $4 popcorn. Together they spend $57. How much is one ticket?
   > Each person pays x + 4, three times over. x = 15: a ticket is $15.
2. 5(x + 3) = 60
   ? A rectangle is 5 cm wide and x + 3 cm long. Its area is 60 square centimeters. Find x.
   > Area = width × length. x + 3 = 12, so x = 9 and the rectangle is 12 cm long.
3. 4(x + 15) = 380
   ? You work 4 shifts. Each shift pays x dollars plus $15 in tips. After 4 shifts you made $380. What is the base pay for one shift?
   > 4x + 60 = 380 → 4x = 320 → x = 80. That's $80 a shift before tips.
4. 6(x - 10) = 210
   ? A phone plan costs x dollars a month, but autopay takes $10 off every month. Six months cost $210. What is the price before the discount?
   > 6x − 60 = 210 → 6x = 270 → x = 45.
5. 2(x + 4) + 12 = 40
   ? A rectangle is x + 4 feet long and 6 feet wide. Its perimeter is 40 feet. Perimeter = 2 × length + 2 × width, so 2(x + 4) + 2(6) = 40. Find x.
   > 2x + 8 + 12 = 40 → 2x + 20 = 40 → x = 10. The rectangle is 14 ft long.
```

## Run it backwards: a first look at factoring

Distributing turns $3(2x + 5)$ into $6x + 15$. Going the other way, pulling out a number that **every** term shares, is called **factoring**.

$$
6x + 15 \quad\longrightarrow\quad 3(\,2x + 5\,)
$$

Both terms are multiples of 3, so the 3 comes out front. What's left inside is each term divided by 3. Then check it by distributing back: $3 \cdot 2x + 3 \cdot 5 = 6x + 15$. ✓ You'll see a lot more of this later in Algebra 1.

### Checkpoint 5

```quiz
title: Checkpoint 5 — put it all together

1. Three friends each buy a movie ticket for $x$ dollars and a \$4 popcorn. Together they spend \$57. Which equation fits?
   - [ ] $3x + 4 = 57$
   - [x] $3(x + 4) = 57$
   - [ ] $x + 3 \cdot 4 = 57$
   - [ ] $3(x + 57) = 4$
   > Each person pays $x + 4$, and there are 3 of them. $3x + 4 = 57$ would mean only one popcorn.

2. Kai's first step on $2(x + 5) = 18$ was $2x + 5 = 18$. What's the mistake?
   - [x] The 2 never multiplied the 5.
   - [ ] He should have subtracted 5 first.
   - [ ] He should have divided by 18.
   - [ ] Nothing — it's right.
   > $2(x + 5) = 2x + 10$. Then $2x = 8$ and $x = 4$.

3. [2 pts] Solve $3(x - 2) + 4 = 13$. What is $x$?
   = 5
   > $3x - 6 + 4 = 13$, so $3x - 2 = 13$, $3x = 15$, and $x = 5$.

4. Backwards: $6x + 15 = 3(\ ?\ )$. What goes inside the parentheses?
   = $2x + 5$
   > $3 \cdot 2x = 6x$ and $3 \cdot 5 = 15$.

5. Backwards: $10x - 25 = 5(\ ?\ )$. What goes inside?
   = $2x - 5$
   > Check by distributing: $5 \cdot 2x - 5 \cdot 5 = 10x - 25$. ✓
```

## Wrap up

- **The number outside multiplies every term inside**: $a(b + c) = ab + ac$, and $a(b - c) = ab - ac$.
- **Draw the arrows.** One arrow per term inside. The sign in front of a term goes with it.
- **Same signs give a positive, different signs give a negative.** A minus in front of parentheses is a hidden $-1$ that flips every sign inside.
- **Distribute, then combine like terms.** Do every set of parentheses first.
- **Solving:** distribute → combine → move → detach → check. Detach first only when the parentheses are the whole side.
- **Backwards** (pulling out what every term shares) is factoring.

Want more reps? The [Distribute it drill](distribute-drill.html) never runs out of problems. [Extra practice](practice.md) has more checkpoints and calculator problems where nothing is recorded. The [cheat sheet](cheatsheet.md) fits on one page if you print it. The [step calculator](calculator.html) takes any equation you type, which is handy for homework. Next up: [solving linear equations](/lessons/math/solving-linear-equations).
