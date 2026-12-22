# Basic Algebra
concept: Aljabar Dasar
summary: What x really means, how to tidy up expressions, and how to solve equations one honest step at a time.

## What x means

In algebra, a letter such as $x$ is a **variable**: a place where a number goes. An **expression** is a recipe that says what to do with that number.

The expression $3x+2$ means "take a number, multiply it by $3$, then add $2$". The $3$ in front of $x$ is the **coefficient**. The $2$, which stands alone, is a **constant**. The parts separated by $+$ and $-$ are **terms**.

### Putting a number in

Replacing the letter with a number is called **substitution**. Choose an expression, then change $x$:

::: widget aval
:::

::: why Why is there no times sign in 3x?
Writing $3\times x$ would be easy to confuse with the letter $x$. So a number written next to a letter means **multiply**: $3x$ is $3$ times $x$, and $ab$ is $a$ times $b$.
:::

::: example Worked example · two letters
Q: Evaluate $3a-2b$ when $a=4$ and $b=-5$.
1. Put each number in brackets: $3(4)-2(-5)$.
2. Multiply first. We get $3\cdot 4=12$, and $2\cdot(-5)$ gives $-10$ here.
3. Subtracting $-10$ is the same as adding $10$: $12+10$.
A: $22$.
:::

::: mistake
bad: "When $x=-3$, $x^2=-3^2=-9$."
good: The whole number is squared: $(-3)^2=(-3)(-3)=9$. Brackets around a negative number keep its sign with it.
:::

::: takeaway
- A letter stands for a number. $3x$ means $3$ times $x$.
- Substitute with brackets, then follow the order: powers, then multiply and divide, then add and subtract.
- The same expression gives a different value for a different $x$.
:::

## Like terms

**Like terms** have exactly the same letters with the same powers. $4x$ and $-x$ are like terms. $3x$ and $3$ are not, and neither are $x^2$ and $x$.

Only like terms can be combined, and you combine them by adding their coefficients:

$$4x+3-x+5=(4x-x)+(3+5)=3x+8$$

### Think of tiles

Picture a long tile for $x$ and a small square tile for $1$. You can count how many of each you have, but a long tile never turns into a small one. Build an expression and watch it simplify:

::: widget aterms
:::

::: example Worked example · two letters
Q: Simplify $5a+2b-3a+4b$.
1. Keep each sign with the term after it: $+5a$, $+2b$, $-3a$, $+4b$.
2. Collect the $a$ terms: $5a-3a=2a$.
3. Collect the $b$ terms: $2b+4b=6b$.
A: $2a+6b$.
:::

::: example Worked example · powers stay apart
Q: Simplify $x^2+3x+2x^2-x$.
1. The $x^2$ terms: $x^2+2x^2=3x^2$.
2. The $x$ terms: $3x-x=2x$.
A: $3x^2+2x$. It cannot be made shorter.
:::

::: mistake
bad: "$3x+8=11x$."
good: $3x$ and $8$ are not like terms. Try $x=2$: $3x+8=14$, but $11x=22$. The answer stays $3x+8$.
:::

::: takeaway
- Combine only terms with the same letters and powers.
- The sign in front belongs to the term.
- $x$ means $1x$, and $-x$ means $-1x$.
:::

## Removing brackets

A number in front of a bracket multiplies **every** term inside. This is the **distributive law**:

$$a(b+c)=ab+ac$$

The area of a rectangle shows why. One side is the number outside and the other side is the whole bracket.

::: widget aexpand
:::

### A minus sign in front

A minus sign before a bracket is the same as multiplying by $-1$, so every sign inside changes:

$$-(x-4)=-x+4$$

::: example Worked example · negative multiplier
Q: Expand $-2(x-5)$.
1. $-2\cdot x=-2x$.
2. $-2\cdot(-5)=+10$.
A: $-2x+10$.
:::

::: example Worked example · two brackets
Q: Simplify $4(2x-1)-3(x-2)$.
1. Expand the first: $8x-4$.
2. Expand the second with $-3$: $-3x+6$.
3. Combine like terms: $8x-3x=5x$ and $-4+6=2$.
A: $5x+2$.
:::

::: example Worked example · dividing every term
Q: Simplify $\dfrac{6x+9}{3}$.
1. The fraction bar divides the whole top.
2. $6x\div 3=2x$ and $9\div 3=3$.
A: $2x+3$.
:::

::: mistake
bad: "$3(x+4)=3x+4$."
good: The $3$ reaches both terms: $3(x+4)=3x+12$. Try $x=1$: the left side is $15$.
:::

::: takeaway
- Multiply every term inside the bracket.
- A negative multiplier flips every sign.
- When dividing a sum, divide every term.
:::

## Solving an equation

An **equation** says that two sides are equal. Solving it means finding the number that makes the statement true.

Think of a **balance scale**. It stays level as long as you do the **same thing to both sides**. The goal is to leave $x$ alone on one side, by undoing what was done to it.

- Undo $+7$ with $-7$, and undo $-7$ with $+7$.
- Undo "times $3$" by dividing by $3$, and undo "divided by $3$" by multiplying by $3$.

Choose your moves and watch the scale:

::: widget abalance
:::

::: why Why undo addition before multiplication?
In $3x+2=14$, the number was first multiplied by $3$ and then $2$ was added. To get back, undo the last step first. It is like taking off shoes before socks. Dividing first is also correct, but it creates fractions.
:::

::: example Worked example · two steps
Q: Solve $3x-7=11$.
1. Add $7$ to both sides: $3x=18$.
2. Divide both sides by $3$: $x=6$.
3. Check: $3(6)-7=11$.
A: $x=6$.
:::

::: example Worked example · a negative coefficient
Q: Solve $-2x+3=11$.
1. Subtract $3$ from both sides: $-2x=8$.
2. Divide both sides by $-2$: $x=-4$.
3. Check: $-2(-4)+3=11$.
A: $x=-4$.
:::

::: mistake
bad: "$x+7=12$, so $x=12+7=19$."
good: To remove $+7$, subtract $7$ from **both** sides: $x=5$. A term that "moves across" changes its sign for this reason.
:::

::: takeaway
- Do the same thing to both sides.
- Undo operations in reverse order.
- Put your answer back into the equation to check it.
:::

## Longer equations

Longer equations use the same moves. Work in this order:

1. Clear fractions by multiplying **every term** by a common denominator.
2. Expand brackets.
3. Collect like terms on each side.
4. Move all $x$ terms to one side and all numbers to the other.
5. Divide, then check.

Pick an equation and reveal it one line at a time. Try to guess each move before you press the button:

::: widget asteps
:::

::: example Worked example · brackets on both sides
Q: Solve $3(2x-1)-2(x-4)=5x+9$.
1. Expand: $6x-3-2x+8=5x+9$.
2. Collect: $4x+5=5x+9$.
3. Subtract $4x$ from both sides: $5=x+9$.
4. Subtract $9$: $-4=x$.
A: $x=-4$.
:::

::: why What if x disappears?
If every $x$ cancels, look at what is left. A false statement such as $2=5$ means **no number** works. A true statement such as $6=6$ means **every number** works.
:::

::: mistake
bad: "$\dfrac{x}{2}+\dfrac{x}{4}=9$, so $2x+x=9$."
good: Multiply **both** sides by $4$. The right side becomes $36$: $2x+x=36$, so $x=12$.
:::

::: takeaway
- Fractions first, then brackets, then like terms.
- Multiply every term, including the ones without a fraction.
- No $x$ left: false means no solution, true means all numbers.
:::

## From words to equations

Many problems arrive as sentences. Translate them in three moves.

1. Say what $x$ stands for, including its unit.
2. Write the other quantities using $x$.
3. Find the sentence that says two things are equal.

::: widget aword
:::

### Rearranging a formula

Sometimes there are two letters and you want one of them alone. The rules do not change: treat the other letter like a number.

::: example Worked example · make y the subject
Q: Solve $2y-3x=12$ for $y$.
1. Add $3x$ to both sides: $2y=3x+12$.
2. Divide **every term** by $2$.
A: $y=\dfrac{3}{2}x+6$.
:::

::: example Worked example · rectangle
Q: A rectangle has width $x$ cm and length $(3x-2)$ cm. Its perimeter is $36$ cm. Find $x$.
1. The perimeter is twice the width plus the length: $2(x+3x-2)=36$.
2. Simplify: $8x-4=36$.
3. So $8x=40$.
A: $x=5$, and the length is $13$ cm.
:::

::: mistake
bad: "5 more than twice a number is $2(x+5)$."
good: First take twice the number, then add $5$: $2x+5$. The expression $2(x+5)$ means twice "the number plus 5".
:::

::: takeaway
- Name $x$ clearly before writing anything.
- Build the other quantities from $x$.
- Answer the question that was asked, with its unit.
:::

## Putting it together

Before you start, ask one question: is this an **expression** or an **equation**?

- An expression has no equals sign. You **simplify** it. The answer still has $x$ in it.
- An equation has an equals sign. You **solve** it. The answer is a value of $x$.

::: example Worked example · same symbols, different jobs
Q: Simplify $2(x+3)-x$, then solve $2(x+3)-x=10$.
1. Expand and collect: $2x+6-x=x+6$.
2. That finishes the first task.
3. For the second, write $x+6=10$ and subtract $6$.
A: The expression is $x+6$. The solution of the equation is $x=4$.
:::

::: mistake
bad: "$\dfrac{2x^2+4x}{2x}=x^2+4x$, after cancelling $2x$ with the first term only."
good: Divide **every** term: $2x^2\div 2x=x$ and $4x\div 2x=2$. The result is $x+2$, for $x\neq 0$.
:::

Now try some yourself. Type an expression like $4x-7$, or just the number for an equation.

::: widget apractice
:::

::: takeaway
- Simplify expressions. Solve equations.
- Every term counts when you multiply or divide.
- Next comes **factoring**, which runs the distributive law backwards.
:::
