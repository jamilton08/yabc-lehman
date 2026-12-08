---
version: 1.0
---

# Algebra magic tricks

I can read your mind. Seriously. Pick a number, follow a few steps, and I'll tell you where you ended up, or what you started with. No cameras, no tricks up my sleeve. Just algebra.

By the end of today you'll know exactly how it works, you'll be able to read other people's minds with an equation, and you'll have built a trick of your own to try on someone at home.

```embed
magic-tricks.html
height: 700
caption: The mind reader. Open it full size from the Mind reader tab.
```

> [!TRY] Before you read on
> 1. Play **Always 5**. Then play it again with a different number. Did it still work?
> 2. Play **Mind reader**. How did it know?
> 3. Don't open **How it works** yet. Make a guess first: why does every number end up in the same place?

## Why it always works

The secret is to stop thinking about **your** number and think about **any** number. Call it $x$.

Picture $x$ as a bag with your number hidden inside, and picture each 1 as a counter. Here's **Always 5** with two different numbers and with $x$:

| Step | Start with 7 | Start with 12 | Start with $x$ |
|---|---|---|---|
| Think of a number | 7 | 12 | $x$ |
| Double it | 14 | 24 | $2x$ — two bags |
| Add 10 | 24 | 34 | $2x + 10$ — two bags, ten counters |
| Divide by 2 | 12 | 17 | $x + 5$ — one bag, five counters |
| Subtract your number | **5** | **5** | $5$ — the bag is gone |

The last step takes away the bag. Whatever was inside it, 7 or 12 or 1,000, is gone, and only the 5 counters are left. That's why it works for everyone.

> [!KEY] The whole secret
> Write every step as an expression in $x$. **If the $x$ cancels out at the end, the answer doesn't depend on the number.** That's a magic trick.

> [!WARNING] Dividing a group
> $\dfrac{2x + 10}{2}$ means **each** part gets divided: $\dfrac{2x}{2} + \dfrac{10}{2} = x + 5$.
> It is **not** $x + 10$. It's the same rule as the distributive property: whatever you do to the group, you do to every term in it.

Open **How it works** in the mind reader and type in your own number. You'll see the bags, the counters, the algebra, and your number side by side.

### Checkpoint 1 — follow the algebra

Here is **Always 1**. Write the expression after each step, starting from $x$. Type answers like `2x + 6`. Order and spaces don't matter, but simplify.

> Think of a number. **Add 3.** **Multiply by 2.** **Subtract 4.** **Divide by 2.** **Subtract your number.**

```quiz
title: Checkpoint 1 — follow the algebra

1. After **add 3**:
   = $x + 3$
   > One bag and three counters.

2. After **multiply by 2**:
   = $2x + 6$
   > Double the whole thing: $2(x + 3) = 2x + 6$. Both the bag and the counters double.

3. After **subtract 4**:
   = $2x + 2$
   > $6 - 4 = 2$. The bags don't change.

4. After **divide by 2**:
   = $x + 1$
   > Divide every term: $\frac{2x}{2} + \frac{2}{2} = x + 1$.

5. After **subtract your number**, what's left?
   = 1
   > $x + 1 - x = 1$. The bag is gone.

6. Why does everyone end at 1?
   - [ ] Because most people pick small numbers.
   - [x] The $x$ cancels out, so the answer doesn't depend on the number.
   - [ ] Because dividing by 2 always gives 1.
   - [ ] It doesn't — it only works for some numbers.
   > After the last step there's no $x$ left: $x + 1 - x = 1$, for every $x$.
```

## The mind reader: solving it backwards

The **Mind reader** doesn't make your number disappear. It keeps it and asks for your answer.

> Multiply your number by 5. Add 3. Multiply by 2. Tell me what you got.

In algebra: $x \to 5x \to 5x + 3 \to 2(5x + 3) = 10x + 6$.

So if you say **76**, the mind reader knows that $10x + 6 = 76$, and solves it:

$$
\begin{aligned}
10x + 6 &= 76 \\
10x &= 70 && \text{subtract 6} \\
x &= 7 && \text{divide by 10}
\end{aligned}
$$

There's even a shortcut: subtract 6 and chop off the zero. $76 \to 70 \to 7$.

> [!NOTE] Undo it backwards
> Every mind-reader trick is an equation. To find the starting number, **undo the steps in reverse order**, each with its opposite: the last step gets undone first. That is exactly what you do on the step calculator.

### Assigned work — read their minds

Each problem is a trick somebody followed and the number they ended with. The equation is already written for you. Solve it to find their number. Every move goes on your tape.

```calc
title: Assigned work — read their minds
points: 2

1. 10x + 6 = 76
   ? Maya did the mind reader: multiply by 5, add 3, multiply by 2. She ended with 76. What was her number?
   > Subtract 6 (10x = 70), then divide by 10. Maya picked 7.
2. 2(x + 4) = 30
   ? Leo added 4, then doubled it. He ended with 30. What was his number?
   > Detach the 2 first (x + 4 = 15), or distribute (2x + 8 = 30). Either way, Leo picked 11.
3. (x + 7)/2 = 9
   ? Ana added 7, then cut it in half. She ended with 9. What was her number?
   > Undo the half first: multiply both sides by 2 to get x + 7 = 18. Then x = 11.
4. 3(x - 2) + 5 = 26
   ? Sam subtracted 2, multiplied by 3, then added 5. He ended with 26. What was his number?
   > Undo the last step first: subtract 5 (3(x − 2) = 21), then divide by 3 (x − 2 = 7). Sam picked 9.
5. 2(5x + 3) = 106
   ? Your cousin did the mind reader and got 106. What number did your cousin pick?
   > 10x + 6 = 106, so 10x = 100 and x = 10. The shortcut works too: 106 → 100 → 10.
6. (3x + 12)/3 - 4 = 5
   ? Kim tripled her number, added 12, divided by 3, then subtracted 4. She ended with 5. What was her number?
   > (3x + 12)/3 is x + 4, and subtracting 4 leaves just x. This trick hands your number right back: Kim picked 5.
```

## Broken tricks

Not every list of steps is a trick. Before you try one on someone, **check the algebra**. If there's still an $x$ at the end, different people end up at different numbers, and the magic falls apart in front of your audience.

> Double it. Add 8. Subtract your number.

$x \to 2x \to 2x + 8 \to x + 8$. There's still a bag! Someone who picks 3 ends at 11, and someone who picks 10 ends at 18. To fix it, the last step should subtract **two** of your number: $2x + 8 - 2x = 8$.

### Checkpoint 2 — break it, fix it

```quiz
title: Checkpoint 2 — break it, fix it

1. "Double it, add 8, subtract your number." Does everyone end at the same number?
   - [ ] Yes, always 8.
   - [x] No — it ends at $x + 8$, which depends on the number.
   - [ ] Yes, always 4.
   - [ ] Only if you pick an even number.
   > $2x + 8 - x = x + 8$. The $x$ never cancels.

2. Think of a number, **add 5**, **multiply by 4**, **divide by 2**, **subtract 2 times your number**. Where does everyone end?
   = 10
   > $x + 5 \to 4x + 20 \to 2x + 10 \to 10$.

3. Simplify $\dfrac{4x + 12}{4}$.
   = $x + 3$
   > Divide every term by 4: $x + 3$.

4. Jo says $\dfrac{2x + 10}{2} = x + 10$. What went wrong?
   - [ ] Nothing — that's right.
   - [x] The 10 has to be divided by 2 as well. It's $x + 5$.
   - [ ] The $2x$ should stay $2x$.
   - [ ] You can't divide an expression with an $x$ in it.
   > Dividing a group divides every term in it, just like distributing.

5. [2 pts] Fill in the blank so the trick always ends at **7**: think of a number, multiply by 3, add ___, divide by 3, subtract your number.
   = 21
   > $3x + 21 \to x + 7 \to 7$. The number you add has to be 3 times the 7, because it gets divided by 3 later.

6. [2 pts] Think of a number, add 6, multiply by 4, divide by 2, then subtract ___ times your number. What number goes in the blank so the $x$ cancels?
   = 2
   > $x + 6 \to 4x + 24 \to 2x + 12$. There are two bags, so subtract 2 times your number: you end at 12.
```

## Build your own trick

Now you're the magician. Open **Build your own** in the [mind reader](magic-tricks.html). Pick a number in the box, then press a step. The algebra updates after every step, so you can see whether you're getting closer to cancelling the $x$.

> [!STEPS] Your trick has to
> 1. Have **at least 4 steps**.
> 2. Use **multiply** and **divide** at least once each.
> 3. End with **no x**. The builder says **It's a trick!** when it does.
> 4. Not create fractions for a whole number. Divide only when every term divides evenly.

When it works, test it on someone: a classmate, someone at home, anyone. Then press **Copy my trick** and paste it into the Google Classroom assignment. That part is graded in Classroom, by me.

> [!TIP] Make it look like magic
> The longer and stranger the steps, the more impressive it looks. "Add your age, multiply by 6, subtract 12…" Just make sure the algebra still cancels. Wanting it to work is the easy part. Checking it is the math.

## Wrap up

- Let $x$ stand for **any** number, then write every step as an expression.
- **Dividing a group divides every term**: $\dfrac{2x + 10}{2} = x + 5$.
- If the $x$ **cancels**, everyone ends at the same number. That's the trick.
- If the $x$ **stays**, you can still read minds: set the expression equal to their answer and **solve it backwards**.

More tricks to try on people are on the [trick cards](trick-cards.md), with the algebra for each one. The [step calculator](calculator.html) solves any mind-reader equation move by move.
