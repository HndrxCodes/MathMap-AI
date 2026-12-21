# Quadratic Equations
concept: Persamaan Kuadrat
summary: What solving a quadratic really means, three ways to do it, and where the quadratic formula comes from.

## What does "solving" mean?

A **quadratic equation** is an equation where the highest power of $x$ is 2. Its standard form is

$$ax^2+bx+c=0\qquad(a\neq 0)$$

For example, $x^2-5x+6=0$ has $a=1$, $b=-5$ and $c=6$.

To **solve** it means to find every number $x$ that makes the equation true. Such a number is called a **root** (or a solution). You can always test a candidate by putting it in. For $x^2-5x+6$:

- $x=2$: $4-10+6=0$. It works.
- $x=3$: $9-15+6=0$. It works.
- $x=4$: $16-20+6=2$. It does not work.

### The picture behind it

Draw $y=x^2-5x+6$. The graph is a U-shaped curve called a **parabola**. A root is an $x$ where $y=0$, which means the curve touches the $x$-axis there. So "solve the equation" and "find where the curve meets the $x$-axis" are the same question.

::: widget hit
:::

::: why Why at most two roots?
A parabola turns around only once. On its way down and then up (or up and then down) it can cross the $x$-axis at most twice. It may also just touch the axis once, or miss it completely.
:::

### Three possible pictures

- **Two roots.** The curve crosses the axis twice.
- **One root.** The curve just touches the axis at its turning point.
- **No real roots.** The curve floats above or below the axis. No real number makes the equation true.

::: example Worked example · test candidates
Q: Which of $x=1,\ x=-1,\ x=-3$ solve $x^2+2x-3=0$?
1. Put $x=1$ in: $1+2-3=0$. Yes.
2. Put $x=-1$ in: $1-2-3=-4$. Not zero, so no.
3. Put $x=-3$ in: $9-6-3=0$. Yes.
A: $x=1$ and $x=-3$ are solutions. $x=-1$ is not.
:::

::: mistake
bad: "A quadratic equation always has two answers."
good: It has *up to* two real answers. Sometimes there is one (the curve touches the axis) and sometimes none (the curve misses the axis).
:::

::: takeaway
- A root is a number that makes $ax^2+bx+c=0$ true. On the graph it is where the parabola meets the $x$-axis.
- A quadratic has two, one or zero real roots.
- You can always check a root by putting it back into the equation.
:::

## Solving by factoring

Here is the key fact behind factoring: **if two numbers multiply to 0, at least one of them is 0.** In symbols, if $A\cdot B=0$, then $A=0$ or $B=0$.

::: why Why is this true?
Suppose $A\cdot B=0$ and $A$ is not 0. Then you can divide both sides by $A$, and what is left is $B=0$. So either $A$ is 0, or $B$ must be.
:::

This turns a hard problem into two easy ones. For $(x-2)(x-3)=0$, either $x-2=0$ or $x-3=0$, so $x=2$ or $x=3$.

### The four steps

1. Move everything to one side so the other side is $0$.
2. Factor the expression.
3. Set each factor equal to $0$ and solve.
4. Check the answers in the original equation.

### How to find the factors

Expand $(x+p)(x+q)$ and you get $x^2+(p+q)x+pq$. So to factor $x^2+bx+c$, look for two numbers $p$ and $q$ with

$$p+q=b\qquad\text{and}\qquad p\cdot q=c$$

Then $x^2+bx+c=(x+p)(x+q)$ and the roots are $x=-p$ and $x=-q$. Try it:

::: widget factor
:::

::: example Worked example · when a = 1
Q: $$x^2-5x+6=0$$
1. We need $p+q=-5$ and $pq=6$. The pair $-2$ and $-3$ works.
2. So $x^2-5x+6=(x-2)(x-3)$.
3. Set each factor to 0: $x-2=0$ or $x-3=0$.
A: $x=2$ or $x=3$.
:::

When $a$ is not 1, look for two numbers that multiply to $a\cdot c$ and add to $b$, then split the middle term.

::: example Worked example · when a is not 1
Q: $$2x^2+7x+3=0$$
1. Multiply $a\cdot c=2\cdot 3=6$. We need two numbers with product 6 and sum 7. They are $1$ and $6$.
2. Split the middle term: $2x^2+x+6x+3=0$.
3. Group: $x(2x+1)+3(2x+1)=0$, so $(2x+1)(x+3)=0$.
4. Set each factor to 0: $2x+1=0$ gives $x=-\frac12$, and $x+3=0$ gives $x=-3$.
A: $x=-\dfrac12$ or $x=-3$.
:::

::: mistake
bad: "$x^2=3x$, so divide both sides by $x$ to get $x=3$."
good: Dividing by $x$ throws away the root $x=0$. Move everything to one side instead: $x^2-3x=0$, so $x(x-3)=0$, and $x=0$ or $x=3$.
:::

::: mistake
bad: "$(x-2)(x-3)=6$, so $x-2=6$ or $x-3=6$."
good: The zero rule only works when the other side is $0$. Expand first: $x^2-5x+6=6$, so $x^2-5x=0$, so $x(x-5)=0$ and $x=0$ or $x=5$. Check $x=5$: $(3)(2)=6$.
:::

::: takeaway
- If $A\cdot B=0$ then $A=0$ or $B=0$. This only works when the other side is exactly $0$.
- To factor $x^2+bx+c$, find $p$ and $q$ with $p+q=b$ and $pq=c$. The roots are $-p$ and $-q$.
- Never divide by an expression that could be $0$. Move terms and factor instead.
:::

## Completing the square

Many quadratics do not factor with whole numbers. Take $x^2+6x+2=0$. No two whole numbers multiply to 2 and add to 6. We need a method that always works. It starts with an easy case.

### The square-root shortcut

If something squared equals a number, take the square root of both sides. Do not forget the $\pm$, because both a positive and a negative number give the same square:

$$(x-1)^2=16\ \Longrightarrow\ x-1=\pm 4\ \Longrightarrow\ x=5\ \text{or}\ x=-3$$

### Turning any quadratic into that shape

The trick is to make the left side a perfect square. Picture $x^2+bx$ as a square of side $x$ plus two strips of size $x$ by $\frac b2$. Together they almost make a bigger square. One small corner is missing, and its area is $\left(\frac b2\right)^2$. Add it, and the pieces form a perfect square:

$$x^2+bx+\left(\tfrac b2\right)^2=\left(x+\tfrac b2\right)^2$$

::: widget square
:::

::: why Why add the missing corner?
Without the corner the shape is not a square, so we cannot take a square root of it. Adding $\left(\frac b2\right)^2$ is exactly what fills the corner. To keep the equation true, whatever you add on the left you must also add on the right.
:::

::: example Worked example · complete the square
Q: $$x^2+6x+2=0$$
1. Move the constant: $x^2+6x=-2$.
2. Here $b=6$, so $\left(\frac b2\right)^2=9$. Add 9 to both sides: $x^2+6x+9=7$.
3. The left side is a perfect square: $(x+3)^2=7$.
4. Take square roots: $x+3=\pm\sqrt7$.
A: $x=-3+\sqrt7$ or $x=-3-\sqrt7$.
:::

### Doing it once for every quadratic

Now use the same steps on $ax^2+bx+c=0$ with letters instead of numbers:

1. Divide by $a$: $x^2+\frac ba x+\frac ca=0$.
2. Move the constant: $x^2+\frac ba x=-\frac ca$.
3. Add $\left(\frac{b}{2a}\right)^2$ to both sides: $x^2+\frac ba x+\frac{b^2}{4a^2}=\frac{b^2}{4a^2}-\frac ca$.
4. Left side is a perfect square. Put the right side over one denominator: $\left(x+\frac{b}{2a}\right)^2=\frac{b^2-4ac}{4a^2}$.
5. Take square roots: $x+\frac{b}{2a}=\pm\frac{\sqrt{b^2-4ac}}{2a}$.
6. Subtract $\frac{b}{2a}$ from both sides.

The result is the **quadratic formula**. It is not magic: it is completing the square, done once and for all.

::: mistake
bad: "$x^2+6x=-2$, so $(x+3)^2=-2$."
good: $(x+3)^2=x^2+6x+9$, so you added $9$ on the left. Add $9$ on the right too: $(x+3)^2=-2+9=7$.
:::

::: takeaway
- If $(x+m)^2=k$ then $x+m=\pm\sqrt k$. Keep both signs.
- To complete the square on $x^2+bx$, add $\left(\frac b2\right)^2$ to **both** sides.
- Doing exactly this on $ax^2+bx+c=0$ gives the quadratic formula.
:::

## The quadratic formula and the discriminant

The steps on the last page end here:

$$x=\frac{-b\pm\sqrt{b^2-4ac}}{2a}$$

It works for every quadratic equation. Put $a$, $b$ and $c$ in, and you get the roots.

### The part under the root

The expression under the square root is called the **discriminant**:

$$D=b^2-4ac$$

It tells you what to expect before you finish:

- $D>0$: two different real roots (the $\pm$ gives two answers).
- $D=0$: one root, because $\pm 0$ is just $0$. The curve touches the axis.
- $D<0$: no real roots, because a negative number has no real square root.

Try your own numbers and watch the parts of the formula change:

::: widget qf
:::

::: example Worked example · D greater than 0
Q: $$2x^2-3x-5=0$$
1. Read the numbers: $a=2$, $b=-3$, $c=-5$.
2. Discriminant: $D=(-3)^2-4(2)(-5)=9+40=49$. It is positive, so there are two roots.
3. Formula: $x=\dfrac{-(-3)\pm\sqrt{49}}{2\cdot 2}=\dfrac{3\pm7}{4}$.
4. Two cases: $\dfrac{3+7}{4}=\dfrac52$ and $\dfrac{3-7}{4}=-1$.
A: $x=\dfrac52$ or $x=-1$.
:::

::: example Worked example · D equal to 0 and D less than 0
Q: How many real roots do $4x^2-12x+9=0$ and $x^2+2x+5=0$ have?
1. First equation: $D=(-12)^2-4(4)(9)=144-144=0$. One root: $x=\dfrac{12}{8}=\dfrac32$.
2. Second equation: $D=2^2-4(1)(5)=4-20=-16$. It is negative.
3. A negative number has no real square root, so the second equation has no real roots.
A: The first has one root, $x=\frac32$. The second has none.
:::

::: mistake
bad: "$b=-3$, so $-b=-3$."
good: $-b$ means "the opposite of $b$". When $b=-3$, $-b=-(-3)=3$.
:::

::: mistake
bad: "For $b=-3$, $b^2=-3^2=-9$."
good: Put the negative number in brackets: $b^2=(-3)^2=9$. A square is never negative, so $D=9-4(2)(-5)=49$.
:::

::: takeaway
- $x=\dfrac{-b\pm\sqrt{b^2-4ac}}{2a}$ solves every quadratic.
- The discriminant $D=b^2-4ac$ tells you the number of real roots: positive means two, zero means one, negative means none.
- Be careful with signs. Put negative numbers in brackets before you square them.
:::

## Sum, product and the vertex

The formula gives two roots. Call them $r$ and $s$. Two quick facts come out of it without any solving.

### Sum and product of the roots

If $r$ and $s$ are the roots, then $a(x-r)(x-s)=ax^2-a(r+s)x+a\,rs$. Compare that with $ax^2+bx+c$:

$$r+s=-\frac ba\qquad\text{and}\qquad r\cdot s=\frac ca$$

You can also see it in the formula. Add $\frac{-b+\sqrt D}{2a}$ and $\frac{-b-\sqrt D}{2a}$. The $\pm\sqrt D$ parts cancel and you get $\frac{-2b}{2a}=-\frac ba$.

### The vertex

The turning point of the parabola is called the **vertex**. It sits exactly halfway between the two roots, so its $x$-coordinate is the average of $r$ and $s$:

$$x_{\text{vertex}}=\frac{r+s}{2}=-\frac{b}{2a}$$

Put that $x$ back into the equation to get the height of the vertex. If $a>0$ it is the lowest point. If $a<0$ it is the highest point.

Choose two roots and see the equation they create:

::: widget vieta
:::

::: example Worked example · build an equation from its roots
Q: Write a quadratic with roots $3$ and $-2$.
1. The sum is $3+(-2)=1$ and the product is $3\cdot(-2)=-6$.
2. With $a=1$ we need $-b=1$ and $c=-6$, so $b=-1$.
3. The equation is $x^2-x-6=0$.
A: $x^2-x-6=0$. Check: $(x-3)(x+2)=x^2-x-6$.
:::

::: example Worked example · exactly one root
Q: For which values of $k$ does $x^2+kx+16=0$ have exactly one real root?
1. One root means the discriminant is zero: $D=k^2-4(1)(16)=0$.
2. So $k^2=64$.
3. Take square roots, keeping both signs: $k=8$ or $k=-8$.
A: $k=8$ or $k=-8$. For example $x^2+8x+16=(x+4)^2$ touches the axis once.
:::

::: example Worked example · highest point
Q: A ball is thrown up, and its height in metres after $t$ seconds is $h=-5t^2+20t$. When is it highest, and how high is it?
1. This is a quadratic with $a=-5$ and $b=20$. Since $a<0$, the vertex is the highest point.
2. Time at the vertex: $t=-\dfrac{b}{2a}=-\dfrac{20}{2(-5)}=2$.
3. Height there: $h=-5(2)^2+20(2)=-20+40=20$.
A: At $t=2$ seconds, at 20 metres.
:::

::: mistake
bad: "The vertex is at $x=\dfrac{b}{2a}$."
good: There is a minus sign: $x=-\dfrac{b}{2a}$. Check with $x^2-6x+5$: the roots are 1 and 5, halfway is 3, and $-\frac{-6}{2}=3$.
:::

::: takeaway
- The roots add up to $-\frac ba$ and multiply to $\frac ca$.
- The vertex is halfway between the roots, at $x=-\frac{b}{2a}$.
- "Exactly one root" means $D=0$. Use it to find a missing number.
:::

## Choosing a method and putting it together

You now have three tools. They all find the same roots. The skill is picking the quickest one.

1. If the equation looks like $(x-m)^2=k$ or $x^2=k$, take square roots (keep $\pm$).
2. Otherwise move everything to one side so it equals $0$. If two whole numbers $p$, $q$ with $p+q=b$ and $pq=c$ jump out, factor.
3. If not, use the quadratic formula. It always works. Calculate $D$ first.
4. Check your answers, and in a word problem also ask whether each root makes sense.

::: example Worked example · a word problem
Q: A rectangle is 3 m longer than it is wide, and its area is 40 m². Find its sides.
1. Let the width be $w$. Then the length is $w+3$ and $w(w+3)=40$.
2. Move everything to one side: $w^2+3w-40=0$.
3. Factor: $(w+8)(w-5)=0$, so $w=-8$ or $w=5$.
4. A width cannot be negative, so we reject $w=-8$.
A: The width is 5 m and the length is 8 m. Check: $5\times 8=40$.
:::

::: example Worked example · when does it land?
Q: A ball's height is $h=-5t^2+20t+25$ metres after $t$ seconds. When does it hit the ground?
1. On the ground $h=0$, so $-5t^2+20t+25=0$.
2. Divide everything by $-5$: $t^2-4t-5=0$.
3. Factor: $(t-5)(t+1)=0$, so $t=5$ or $t=-1$.
4. Time cannot be negative, so we reject $t=-1$.
A: The ball lands after 5 seconds. Check: $-125+100+25=0$.
:::

::: mistake
bad: "Both roots are always valid answers."
good: In a word problem, test each root against the story. A negative length or negative time usually has to be rejected.
:::

Now try some yourself. Type the roots separated by commas, like $2, 5$. If there is no real root, type **none**.

::: widget qpractice
:::

::: takeaway
- Square form: take roots with $\pm$. Easy factors: factor. Everything else: the formula.
- $x=\dfrac{-b\pm\sqrt{b^2-4ac}}{2a}$, and $D=b^2-4ac$ counts the real roots.
- Roots add to $-\frac ba$ and multiply to $\frac ca$. The vertex is at $x=-\frac{b}{2a}$.
- Check every answer, and check that it makes sense in the story.
:::
