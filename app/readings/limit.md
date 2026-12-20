# Limits
concept: Limit
summary: Where a function is heading as x gets close to a number, and how to find it without guessing.

## What is a limit?

Imagine walking toward a door. With every step you get closer to it. A **limit** asks one simple question: *as $x$ gets close to a number $a$, what value is $f(x)$ getting close to?*

It does **not** ask what happens exactly at $a$. It only looks at the values *around* $a$.

### A first example

Take $f(x)=\dfrac{x^2-1}{x-1}$. If you put $x=1$ into it, you get $\dfrac{0}{0}$. That has no value, so $f(1)$ does not exist. But look at what happens *near* 1:

- $f(0.9)=1.9$ and $f(0.99)=1.99$
- $f(1.1)=2.1$ and $f(1.01)=2.01$

The closer $x$ gets to 1, the closer $f(x)$ gets to 2. We write this as:

$$\lim_{x\to 1}\frac{x^2-1}{x-1}=2$$

Read it as: "the limit of $f(x)$ as $x$ approaches 1 is 2."

::: widget approach
:::

::: why Why do we need limits at all?
Think of the speed of a car at one exact moment. Speed is distance divided by time, but in zero time both are zero, so you get $\frac{0}{0}$. Limits fix this. Measure the average speed over a shorter and shorter time, and those averages settle on one number. That number is the speed at that moment.
:::

### Three ideas to remember

- A limit is about values **near** $a$, not the value **at** $a$.
- $x$ can get as close to $a$ as you like, but it never has to *equal* $a$.
- A limit can exist even when $f(a)$ is undefined, or when $f(a)$ is a different number.

::: example Worked example · see it in numbers
Q: $$\lim_{x\to 2}(3x+1)$$
1. Pick values of $x$ close to 2 on both sides. Try $1.9,\ 1.99,\ 2.01,\ 2.1$.
2. Compute $f(x)=3x+1$ for each: $6.7,\ 6.97,\ 7.03,\ 7.3$.
3. The values get closer and closer to 7 from both sides.
A: $$\lim_{x\to 2}(3x+1)=7$$
:::

::: mistake
bad: "The limit is whatever $f(a)$ is, so a limit is just plugging in."
good: Sometimes plugging in works, but the limit is really about nearby values. In the first example, $f(1)$ doesn't exist, yet the limit is 2.
:::

::: takeaway
- $\lim_{x\to a}f(x)=L$ means $f(x)$ gets as close to $L$ as we like when $x$ is close enough to $a$.
- The value of $f$ at $a$ itself does not matter.
:::

## Left side, right side

You can walk toward a number from two directions. From the left, the values of $x$ are a little smaller than $a$. We write $x\to a^-$. From the right, they are a little bigger. We write $x\to a^+$.

A limit exists only when **both sides head to the same value**:

$$\begin{aligned}\lim_{x\to a}f(x)=L\ &\Longleftrightarrow\ \lim_{x\to a^-}f(x)=L\\ &\phantom{\Longleftrightarrow}\ \text{and}\ \lim_{x\to a^+}f(x)=L\end{aligned}$$

::: widget sides
:::

### Three ways a limit can fail to exist

1. **A jump.** The two sides head to different numbers. For example, $\dfrac{|x|}{x}$ equals $1$ when $x>0$ and $-1$ when $x<0$. So near 0 it is $-1$ on the left and $1$ on the right.
2. **Growing without bound.** For $\dfrac1x$ near 0, the values get huge: very large and positive on the right, very large and negative on the left. Infinity is not a number, so there is no number the values settle on.
3. **Swinging forever.** For $\sin\!\left(\dfrac1x\right)$ near 0, the values keep moving between $-1$ and $1$. They never settle.

::: why Writing "= ∞"
Sometimes you will see $\lim_{x\to 0^+}\frac1x=\infty$. This is a short way to say "the values grow without bound." It describes how the limit fails. It does not mean the limit is a number.
:::

::: example Worked example · the value at the point does not matter
Q: $$f(x)=\begin{cases}x+1 & x\neq 2\\ 10 & x=2\end{cases}\qquad\text{Find }\lim_{x\to 2}f(x).$$
1. A limit ignores the point $x=2$ itself. So use the rule for $x\neq 2$, which is $x+1$.
2. As $x\to 2$, $x+1\to 3$.
3. The strange value $f(2)=10$ does not change this.
A: $$\lim_{x\to 2}f(x)=3 \quad(\text{even though } f(2)=10)$$
:::

::: example Worked example · a jump
Q: $$f(x)=\begin{cases}2x & x<1\\ x+3 & x\ge 1\end{cases}\qquad\text{Find }\lim_{x\to 1}f(x).$$
1. From the left ($x<1$), use $2x$. As $x\to 1^-$, $2x\to 2$.
2. From the right ($x\ge 1$), use $x+3$. As $x\to 1^+$, $x+3\to 4$.
3. The two sides head to different numbers, 2 and 4.
A: $$\lim_{x\to 1}f(x)\ \text{does not exist}$$
:::

::: mistake
bad: "$f(1)=4$ exists, so the limit at 1 exists."
good: These are two different questions. Here $f(1)=4$, but the limit does not exist because the left side heads to 2.
:::

::: takeaway
- A two-sided limit exists only if the left and right limits both exist and are equal.
- A limit can fail because of a jump, growth without bound, or swinging forever.
- "The limit does not exist" and "$f(a)$ does not exist" are different statements.
:::

## Finding limits by substitution

Most limits you meet are easy: just put $a$ into the function. Why is that allowed? Because limits follow simple rules. Suppose $f(x)\to A$ and $g(x)\to B$ as $x\to a$. Then:

- **Sum:** $f(x)+g(x)\to A+B$
- **Constant multiple:** $c\,f(x)\to cA$
- **Product:** $f(x)\,g(x)\to AB$
- **Quotient:** $\dfrac{f(x)}{g(x)}\to\dfrac AB$, as long as $B\neq 0$
- **Power:** $\big(f(x)\big)^n\to A^n$

These are believable. If $f(x)$ is very close to 2 and $g(x)$ is very close to 3, then $f(x)+g(x)$ must be very close to 5.

Because of these rules, for polynomials and for fractions whose bottom is not zero at $a$, you can simply substitute:

$$\lim_{x\to a}f(x)=f(a)$$

::: example Worked example · direct substitution
Q: $$\lim_{x\to 2}\left(3x^2-x+4\right)$$
1. This is a polynomial, so we can substitute $x=2$.
2. $3(2)^2-2+4=12-2+4$.
A: $$\lim_{x\to 2}\left(3x^2-x+4\right)=14$$
:::

### What substitution can tell you

When you substitute $x=a$, one of three things happens:

1. **You get a number.** You are done. That number is the limit.
2. **You get $\dfrac{k}{0}$ with $k\neq 0$.** The values blow up near $a$. Check each side. The limit is not a number.
3. **You get $\dfrac{0}{0}$.** This is **not an answer**. It is a signal that something can be simplified. The next page shows how.

::: widget lab
:::

::: example Worked example · a $\frac{k}{0}$ result
Q: $$\lim_{x\to 2}\frac{1}{x-2}$$
1. Substitute $x=2$: we get $\frac10$, so the values blow up.
2. From the right, $x-2$ is a tiny positive number, so $\frac{1}{x-2}$ is hugely positive.
3. From the left, $x-2$ is a tiny negative number, so $\frac{1}{x-2}$ is hugely negative.
A: $$\lim_{x\to 2}\frac{1}{x-2}\ \text{does not exist}$$
:::

::: mistake
bad: "I got $\frac{0}{0}$, so the answer is 0." (or 1, or "undefined, so no limit")
good: $\frac00$ means "not decided yet". Simplify the expression first, then look at the limit again.
:::

::: takeaway
- Try substitution first. It is the fastest check.
- A number means you are done. $\frac k0$ means the limit is not a number. $\frac00$ means simplify.
:::

## When you get 0/0: simplify first

Why does $\frac00$ mean "simplify"? If the top and the bottom both become 0 at $x=a$, then both have $(x-a)$ as a factor. That shared factor is what makes the fraction $\frac00$. Remove it and the problem goes away.

"But we are not allowed to divide by zero!" Right. But we only cancel $(x-a)$ for $x\neq a$, and a limit never uses $x=a$. So it is legal.

### Method 1: Factor and cancel

::: example Worked example · factor and cancel
Q: $$\lim_{x\to 3}\frac{x^2-9}{x-3}$$
1. Substitute $x=3$: we get $\frac00$, so simplify.
2. Factor the top: $x^2-9=(x-3)(x+3)$.
3. Cancel $(x-3)$ for $x\neq 3$: the fraction becomes $x+3$.
4. Now substitute: $3+3=6$.
A: $$\lim_{x\to 3}\frac{x^2-9}{x-3}=6$$
:::

::: example Worked example · both top and bottom factor
Q: $$\lim_{x\to 1}\frac{x^2-1}{x^2-3x+2}$$
1. Substituting gives $\frac00$.
2. Factor the top: $x^2-1=(x-1)(x+1)$.
3. Factor the bottom: $x^2-3x+2=(x-1)(x-2)$.
4. Cancel $(x-1)$: we get $\dfrac{x+1}{x-2}$.
5. Substitute $x=1$: $\dfrac{1+1}{1-2}=-2$.
A: $$\lim_{x\to 1}\frac{x^2-1}{x^2-3x+2}=-2$$
:::

::: example Worked example · a difference of cubes
Q: $$\lim_{x\to 2}\frac{x^3-8}{x^2-4}$$
1. Substituting gives $\frac00$.
2. Use $a^3-b^3=(a-b)(a^2+ab+b^2)$. So $x^3-8=(x-2)(x^2+2x+4)$.
3. Factor the bottom: $x^2-4=(x-2)(x+2)$.
4. Cancel $(x-2)$: we get $\dfrac{x^2+2x+4}{x+2}$.
5. Substitute $x=2$: $\dfrac{4+4+4}{4}=3$.
A: $$\lim_{x\to 2}\frac{x^3-8}{x^2-4}=3$$
:::

### Method 2: Multiply by the conjugate

When the problem has a square root, factoring does not help. Use the conjugate instead. The conjugate of $\sqrt{u}-c$ is $\sqrt{u}+c$. Multiplying them removes the root, because $(\sqrt u-c)(\sqrt u+c)=u-c^2$.

::: example Worked example · conjugate
Q: $$\lim_{x\to 0}\frac{\sqrt{x+4}-2}{x}$$
1. Substituting gives $\frac00$.
2. Multiply top and bottom by the conjugate $\sqrt{x+4}+2$. This does not change the value, because we are multiplying by 1.
3. The top becomes $(x+4)-4=x$. So the fraction is $\dfrac{x}{x\left(\sqrt{x+4}+2\right)}$.
4. Cancel $x$ (for $x\neq 0$): we get $\dfrac{1}{\sqrt{x+4}+2}$.
5. Substitute $x=0$: $\dfrac{1}{\sqrt4+2}=\dfrac14$.
A: $$\lim_{x\to 0}\frac{\sqrt{x+4}-2}{x}=\frac14$$
:::

### Method 3: Work backwards

::: example Worked example · find the missing number
Q: $$\text{Find } k \text{ so that } \lim_{x\to 3}\frac{x^2+kx-3}{x-3} \text{ exists, then find the limit.}$$
1. The bottom goes to 0 as $x\to 3$. For the limit to be a number, the top must also go to 0. Otherwise we would get $\frac{k}{0}$.
2. Set the top to 0 at $x=3$: $9+3k-3=0$. So $k=-2$.
3. Now the top is $x^2-2x-3=(x-3)(x+1)$.
4. Cancel $(x-3)$: we get $x+1$. Substitute $x=3$: $4$.
A: $$k=-2 \quad\text{and}\quad \lim_{x\to 3}\frac{x^2-2x-3}{x-3}=4$$
:::

::: widget practice
:::

::: mistake
bad: Cancel parts that are added, like $\dfrac{x^2+3}{x+3}=x$.
good: You can only cancel **factors**, which are things multiplied. Factor first, then cancel.
:::

::: takeaway
- $\frac00$ means the top and the bottom share a factor. Factor and cancel it.
- For square roots, multiply top and bottom by the conjugate.
- If the limit must exist and the bottom goes to 0, the top must go to 0 as well.
:::

## Limits at infinity

Sometimes we ask what happens when $x$ gets huge. We write $x\to\infty$. Here is the most important one:

$$\lim_{x\to\infty}\frac1x=0$$

Try it: $\frac1{10}=0.1$, $\frac1{1000}=0.001$, $\frac1{1{,}000{,}000}=0.000001$. The bigger $x$ is, the closer $\frac1x$ gets to 0. The same is true for $\frac{1}{x^2}$, $\frac1{x^3}$, and so on.

### Fractions with powers of $x$

For a fraction of polynomials, **divide the top and the bottom by the highest power of $x$ in the bottom**. Every leftover $\frac{1}{x^n}$ then goes to 0.

::: example Worked example · same powers
Q: $$\lim_{x\to\infty}\frac{3x^2+1}{x^2-5}$$
1. The highest power in the bottom is $x^2$. Divide the top and the bottom by $x^2$.
2. We get $\dfrac{3+\frac{1}{x^2}}{1-\frac{5}{x^2}}$.
3. As $x\to\infty$, $\frac1{x^2}\to 0$ and $\frac5{x^2}\to 0$.
4. So the fraction goes to $\dfrac{3+0}{1-0}$.
A: $$\lim_{x\to\infty}\frac{3x^2+1}{x^2-5}=3$$
:::

::: example Worked example · smaller power on top
Q: $$\lim_{x\to\infty}\frac{5x+2}{x^2+1}$$
1. Divide the top and the bottom by $x^2$.
2. We get $\dfrac{\frac5x+\frac2{x^2}}{1+\frac1{x^2}}$.
3. The top goes to $0+0=0$ and the bottom goes to $1$.
A: $$\lim_{x\to\infty}\frac{5x+2}{x^2+1}=0$$
:::

::: example Worked example · bigger power on top
Q: $$\lim_{x\to\infty}\frac{2x^3+1}{x^2+4}$$
1. Divide the top and the bottom by $x^2$.
2. We get $\dfrac{2x+\frac1{x^2}}{1+\frac4{x^2}}$.
3. The top keeps growing (because of $2x$), and the bottom goes to 1.
A: $$\lim_{x\to\infty}\frac{2x^3+1}{x^2+4}\ \text{grows without bound, so it has no finite limit}$$
:::

::: why A shortcut you can trust
Compare the highest power on top with the highest power on the bottom. If the top's is **smaller**, the limit is 0. If they are **equal**, the limit is the ratio of the leading coefficients (above, $\frac31=3$). If the top's is **bigger**, the values grow without bound.
:::

### A difference of square roots

::: example Worked example · the conjugate again
Q: $$\lim_{x\to\infty}\left(\sqrt{x^2+x}-x\right)$$
1. Both parts are huge, so we cannot just guess. Multiply by the conjugate $\dfrac{\sqrt{x^2+x}+x}{\sqrt{x^2+x}+x}$.
2. The top becomes $(x^2+x)-x^2=x$. So we have $\dfrac{x}{\sqrt{x^2+x}+x}$.
3. Divide the top and the bottom by $x$ (for $x>0$, $\sqrt{x^2}=x$). We get $\dfrac{1}{\sqrt{1+\frac1x}+1}$.
4. As $x\to\infty$, $\frac1x\to 0$. So the bottom goes to $\sqrt1+1=2$.
A: $$\lim_{x\to\infty}\left(\sqrt{x^2+x}-x\right)=\frac12$$
:::

::: widget bigx
:::

### What it means in real life

Suppose a tank holds $V(t)=\dfrac{100}{t+1}$ litres after $t$ minutes. As $t\to\infty$, $t+1$ gets huge, so $V(t)\to 0$. The tank gets closer and closer to empty. It never goes below 0.

If $\lim_{x\to\infty}f(x)=L$, the graph of $f$ gets closer and closer to the horizontal line $y=L$. That line is called a **horizontal asymptote**.

::: mistake
bad: "$\infty-\infty=0$", so $\sqrt{x^2+x}-x\to 0$.
good: $\infty-\infty$ is not decided. It is like $\frac00$. Simplify first. Above, the answer is $\frac12$.
:::

::: takeaway
- $\frac1{x^n}\to 0$ as $x\to\infty$. This is the key fact.
- For fractions of polynomials, divide by the highest power of $x$ in the bottom.
- If $f(x)\to L$ as $x\to\infty$, then $y=L$ is a horizontal asymptote.
:::

## Trigonometric limits

There is one special limit that you should know. The angle $x$ must be in **radians**:

$$\lim_{x\to 0}\frac{\sin x}{x}=1$$

Why is it 1? It is not a trick. A picture shows it. On the unit circle, take a small angle $x$ with $0<x<\frac\pi2$. Three lengths appear: the height $\sin x$, the curved arc $x$, and the tangent line $\tan x$. They always satisfy:

$$\sin x \;<\; x \;<\; \tan x$$

::: widget trig
:::

Divide everything by $\sin x$. Then $1<\dfrac{x}{\sin x}<\dfrac{1}{\cos x}$. Flip all three (which reverses the inequalities):

$$\cos x \;<\; \frac{\sin x}{x} \;<\; 1$$

As $x\to 0$, $\cos x\to 1$. So $\frac{\sin x}{x}$ is squeezed between $\cos x$ and $1$, and both of them head to 1. That forces $\frac{\sin x}{x}\to 1$. This idea is called the **Squeeze Theorem**. The same result holds for negative $x$, because $\frac{\sin x}{x}$ has the same value for $x$ and $-x$.

### What follows from it

::: example Worked example · tan x over x
Q: $$\lim_{x\to 0}\frac{\tan x}{x}$$
1. Write $\tan x=\dfrac{\sin x}{\cos x}$. So $\dfrac{\tan x}{x}=\dfrac{\sin x}{x}\cdot\dfrac{1}{\cos x}$.
2. As $x\to0$: $\frac{\sin x}{x}\to 1$ and $\frac1{\cos x}\to 1$.
A: $$\lim_{x\to 0}\frac{\tan x}{x}=1$$
:::

::: example Worked example · a number inside the sine
Q: $$\lim_{x\to 0}\frac{\sin 5x}{3x}$$
1. We want the form $\frac{\sin(\text{something})}{\text{the same something}}$. Multiply and divide by 5: $\dfrac{\sin 5x}{3x}=\dfrac53\cdot\dfrac{\sin 5x}{5x}$.
2. As $x\to 0$, $5x\to 0$ too. So $\dfrac{\sin 5x}{5x}\to 1$.
3. That leaves $\dfrac53\cdot 1$.
A: $$\lim_{x\to 0}\frac{\sin 5x}{3x}=\frac53$$
:::

::: why The general pattern
For any numbers $a$ and $b\neq 0$: $\displaystyle\lim_{x\to 0}\frac{\sin ax}{bx}=\frac ab$. The number in front of $x$ inside the sine goes on top. The number in front of $x$ in the bottom goes on the bottom.
:::

::: example Worked example · one more trig limit
Q: $$\lim_{x\to 0}\frac{1-\cos x}{x^2}$$
1. Multiply top and bottom by $1+\cos x$. The top becomes $1-\cos^2x=\sin^2x$.
2. So we have $\dfrac{\sin^2x}{x^2\,(1+\cos x)}=\left(\dfrac{\sin x}{x}\right)^2\cdot\dfrac{1}{1+\cos x}$.
3. As $x\to 0$: $\left(\frac{\sin x}{x}\right)^2\to 1$ and $\frac{1}{1+\cos x}\to\frac{1}{1+1}=\frac12$.
A: $$\lim_{x\to 0}\frac{1-\cos x}{x^2}=\frac12$$
:::

::: mistake
bad: $\displaystyle\lim_{x\to 0}\frac{\sin 5x}{x}=1$
good: The 5 matters. $\dfrac{\sin 5x}{x}=5\cdot\dfrac{\sin 5x}{5x}\to 5$.
:::

::: mistake
bad: $\displaystyle\lim_{x\to 0}\frac{1-\cos x}{x^2}=1$ (or 0)
good: The bottom is $x^2$, not $x$. The correct value is $\frac12$.
:::

::: takeaway
- $\displaystyle\lim_{x\to0}\frac{\sin x}{x}=1$ and $\displaystyle\lim_{x\to0}\frac{\tan x}{x}=1$ (with $x$ in radians).
- $\displaystyle\lim_{x\to0}\frac{\sin ax}{bx}=\frac ab$.
- $\displaystyle\lim_{x\to0}\frac{1-\cos x}{x^2}=\frac12$.
:::

## Putting it all together

When a limit problem is in front of you, follow this order:

1. **Substitute.** If you get a number, you are done.
2. **Got $\frac k0$ (with $k\neq 0$)?** Check the left and the right. The limit is not a number.
3. **Got $\frac00$?** Factor and cancel. If there is a square root, use the conjugate. If there is a sine, tangent or cosine, use the trig limits.
4. **$x\to\infty$?** Divide the top and the bottom by the highest power of $x$ in the bottom.
5. **Check the answer.** Test a few values near $a$ and see if they agree.

::: example Worked example · mixed practice 1
Q: $$\lim_{x\to -2}\frac{x^2+x-2}{x^2-4}$$
1. Substituting $x=-2$ gives $\frac00$.
2. Factor: $x^2+x-2=(x+2)(x-1)$ and $x^2-4=(x-2)(x+2)$.
3. Cancel $(x+2)$: we get $\dfrac{x-1}{x-2}$.
4. Substitute $x=-2$: $\dfrac{-3}{-4}$.
A: $$\lim_{x\to -2}\frac{x^2+x-2}{x^2-4}=\frac34$$
:::

::: example Worked example · mixed practice 2
Q: $$\lim_{x\to\infty}\frac{4x^2-x}{2x^2+7}$$
1. The top and the bottom have the same highest power, $x^2$.
2. Divide both by $x^2$: $\dfrac{4-\frac1x}{2+\frac7{x^2}}$.
3. As $x\to\infty$ we get $\dfrac{4-0}{2+0}$.
A: $$\lim_{x\to\infty}\frac{4x^2-x}{2x^2+7}=2$$
:::

::: widget lab
:::

### The most common mistakes

::: mistake
bad: Saying $\frac00=0$ or $\frac00=1$.
good: $\frac00$ is a signal to simplify, not an answer.
:::

::: mistake
bad: Thinking the limit is $f(a)$ every time.
good: The limit is about nearby values. It can exist when $f(a)$ does not, and it can differ from $f(a)$.
:::

::: mistake
bad: Checking only one side of $a$.
good: A two-sided limit needs both sides to agree.
:::

::: mistake
bad: Cancelling terms that are added, not multiplied.
good: Only cancel factors. Factor first.
:::

### Conclusion

A limit tells you where a function is **heading**, not where it **is**. Start by substituting. If that fails, the form you get tells you what to do: $\frac k0$ means look at each side, $\frac00$ means simplify, and $x\to\infty$ means divide by the highest power. Every formula on this page came from one idea: look closely at the values near the point.

Now put it to work. The practice set below uses the same ideas, and each wrong answer will show you which step to revisit.
