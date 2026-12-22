# Factoring
concept: Faktorisasi
summary: What factoring really is, why the "find two numbers" rule works, and how to factor any expression you are likely to meet.

## What factoring means

You already factor numbers. Writing $12$ as $3\times 4$ is **factoring**: you turn one number into a product of smaller parts, called **factors**.

Algebra does the same with expressions. **Expanding** multiplies brackets out. **Factoring** goes the other way and puts the brackets back:

$$(x+2)(x+3)\ \xrightarrow{\ \text{expand}\ }\ x^2+5x+6$$

$$x^2+5x+6\ \xrightarrow{\ \text{factor}\ }\ (x+2)(x+3)$$

### A product is an area

The area of a rectangle is width times height. So a rectangle with sides $x+p$ and $x+q$ has area $(x+p)(x+q)$. Cut it into four pieces and add them up: you get the expanded form. Move the sliders and watch both forms describe the same rectangle.

::: widget farea
:::

::: why Why is factoring worth learning?
A product tells you things a sum hides. From $(x+2)(x+3)=0$ you can read the solutions at once. In a fraction, a factor on top can cancel with the same factor below. Both ideas return in quadratic equations and in limits.
:::

::: example Worked example · check by expanding
Q: Is $x^2+7x+10=(x+2)(x+5)$?
1. Expand the right side: $x\cdot x+5x+2x+2\cdot 5$.
2. Collect like terms: $x^2+7x+10$.
3. It matches the left side.
A: Yes. Expanding is always a free way to check a factorisation.
:::

::: mistake
bad: "$(x+3)^2=x^2+9$."
good: $(x+3)^2=(x+3)(x+3)$, which has four pieces: $x^2+3x+3x+9=x^2+6x+9$. The two middle strips are easy to forget.
:::

::: takeaway
- Factoring turns a sum into a product. Expanding turns a product into a sum.
- $(x+p)(x+q)=x^2+(p+q)x+pq$.
- You can always check a factorisation by expanding it.
:::

## Take out the common factor

This is the first thing to try, every time. If every term shares a factor, pull it out in front of a bracket. It is the **distributive law** read backwards:

$$a\cdot b+a\cdot c=a(b+c)$$

### The greatest common factor

For $6x^2+9x$, both terms can be divided by $3$, and both contain $x$. So the **greatest common factor** is $3x$. Divide each term by it to find what stays inside:

$$6x^2+9x=3x(2x+3)$$

Choose a factor to take out. A factor can be allowed but not the biggest one.

::: widget fgcf
:::

::: example Worked example · numbers and letters
Q: Factor $8x^3-12x^2$.
1. The greatest number that divides $8$ and $12$ is $4$.
2. Both terms contain at least $x^2$.
3. Divide each term by $4x^2$: $8x^3\div 4x^2=2x$ and $12x^2\div 4x^2=3$.
A: $8x^3-12x^2=4x^2(2x-3)$.
:::

::: example Worked example · a bracket can be the common factor
Q: Factor $x(x+4)+2(x+4)$.
1. Both parts contain the whole bracket $(x+4)$.
2. Take it out. What is left is $x$ from the first part and $2$ from the second.
3. So the result is $(x+4)(x+2)$.
A: $(x+4)(x+2)$. This step is used again when the number in front of $x^2$ is not 1.
:::

::: mistake
bad: "$5x^2+5x=5x(x)$, because the second term was used up."
good: Dividing $5x$ by $5x$ leaves $1$, not nothing. $5x^2+5x=5x(x+1)$.
:::

::: takeaway
- Always look for a common factor first.
- Take the largest number and the lowest power of $x$ that every term has.
- A term that equals the common factor leaves a $1$ inside the bracket.
:::

## Factoring x² + bx + c

Look again at the expansion:

$$(x+p)(x+q)=x^2+(p+q)x+pq$$

Compare it with $x^2+bx+c$. The two match exactly when

$$p+q=b\qquad\text{and}\qquad p\cdot q=c$$

So the rule "find two numbers that add to $b$ and multiply to $c$" is not a trick. It is the expansion, read backwards.

### The box method

Put the four pieces of the product in a box. The corner pieces give $x^2$ and $c$. The other two pieces must add up to the middle term $bx$. This also works with negative numbers. Pick an expression, then move $p$ and $q$ until both conditions are met:

::: widget fbox
:::

### A faster search

1. List the pairs of whole numbers that multiply to $c$.
2. Pick the pair whose sum is $b$.
3. Write $(x+p)(x+q)$ and expand it once to check.

::: example Worked example · all positive
Q: $$x^2+9x+20$$
1. Pairs with product $20$: $1$ and $20$, $2$ and $10$, $4$ and $5$.
2. Only $4+5=9$.
3. Check: $(x+4)(x+5)=x^2+9x+20$.
A: $(x+4)(x+5)$.
:::

::: example Worked example · when no whole numbers work
Q: Can $x^2+2x+5$ be factored with whole numbers?
1. Pairs with product $5$: $1$ and $5$, or $-1$ and $-5$.
2. Their sums are $6$ and $-6$. Neither is $2$.
3. So there is no such pair.
A: No. Some expressions cannot be factored this way, and that is a correct answer.
:::

::: mistake
bad: "For $x^2+7x+12$, use $p+q=12$ and $pq=7$."
good: The other way round. The **product** is the last number and the **sum** is the middle one: $p+q=7$ and $pq=12$, so $(x+3)(x+4)$.
:::

::: takeaway
- For $x^2+bx+c$, find $p+q=b$ and $pq=c$. Then write $(x+p)(x+q)$.
- Start from the product: there are only a few pairs to try.
- If no pair works, the expression does not factor with whole numbers.
:::

## Reading the signs

The signs of $b$ and $c$ tell you the signs of $p$ and $q$ before you try any numbers. Think about the product first, then the sum.

- **$c$ is positive:** $p$ and $q$ have the **same** sign. They are both positive if $b$ is positive, and both negative if $b$ is negative.
- **$c$ is negative:** $p$ and $q$ have **different** signs. The one with the larger size takes the sign of $b$.

::: why Why does this work?
Two numbers with the same sign have a positive product. Two numbers with different signs have a negative product. Once the signs differ, adding them is really a subtraction, so the bigger one decides the sign of the sum.
:::

Decide the signs first, then see the factors:

::: widget fsign
:::

::: example Worked example · both negative
Q: $$x^2-8x+15$$
1. $c=15$ is positive and $b=-8$ is negative, so both numbers are negative.
2. Pairs with product $15$: $-1$ and $-15$, $-3$ and $-5$.
3. $-3+(-5)=-8$.
A: $(x-3)(x-5)$.
:::

::: example Worked example · different signs
Q: $$x^2+2x-24$$
1. $c=-24$ is negative, so the signs differ.
2. $b=2$ is positive, so the larger number is positive.
3. We need a difference of $2$: $6$ and $-4$.
A: $(x+6)(x-4)$.
:::

::: mistake
bad: "$x^2-x-6=(x+3)(x-2)$."
good: Expand it: $x^2+x-6$. The middle sign is wrong. The larger number must be negative: $(x-3)(x+2)$.
:::

::: takeaway
- Positive $c$: same signs, matching the sign of $b$.
- Negative $c$: different signs, the larger size follows $b$.
- One quick expansion catches a sign error.
:::

## When a is not 1

For $2x^2+7x+3$, the number in front of $x^2$ is $2$, so the two numbers from before no longer work directly. The **ac method** turns the problem into one you know.

1. Multiply $a$ and $c$.
2. Find two numbers with product $ac$ and sum $b$.
3. Use them to **split** the middle term into two terms.
4. Group in pairs and take out the common factor twice.

::: why Why does splitting the middle term help?
It does not change the value, because the two new terms add back to $bx$. It only gives four terms that can be paired. The condition on the product is what makes the two brackets come out the same.
:::

Pick an expression, choose the pair, and follow each line:

::: widget fac
:::

::: example Worked example · with a negative number
Q: $$3x^2-10x+8$$
1. $ac=3\cdot 8=24$ and $b=-10$. The pair is $-4$ and $-6$.
2. Split: $3x^2-6x-4x+8$.
3. Group: $3x(x-2)-4(x-2)$.
4. Take out $(x-2)$.
A: $(x-2)(3x-4)$.
:::

::: mistake
bad: "$2x^2+7x+3=(x+1)(x+6)$, because $1\cdot 6=6$ and $1+6=7$."
good: $1$ and $6$ are only used to **split** the middle term. Expanding $(x+1)(x+6)$ gives $x^2+7x+6$. The correct answer is $(2x+1)(x+3)$.
:::

::: takeaway
- Multiply $a\cdot c$, find the pair for $ac$ and $b$, split, then group.
- The two brackets after grouping must be identical. If not, check your signs.
- Take out any common factor first. It makes the numbers much smaller.
:::

## Special patterns

Some shapes appear so often that they are worth knowing on sight.

### Difference of squares

$$a^2-b^2=(a-b)(a+b)$$

Cut a small square of side $b$ out of a big square of side $a$. The L-shape that is left can be rearranged into one rectangle. Try it:

::: widget fdsq
:::

### Perfect square trinomials

$$a^2+2ab+b^2=(a+b)^2$$

$$a^2-2ab+b^2=(a-b)^2$$

To spot one, check that the first and last terms are squares, and that the middle term is twice the product of their square roots.

::: example Worked example · difference of squares
Q: Factor $9x^2-49$.
1. $9x^2=(3x)^2$ and $49=7^2$.
2. Use $a=3x$ and $b=7$.
A: $(3x-7)(3x+7)$.
:::

::: example Worked example · perfect square
Q: Factor $x^2-12x+36$.
1. $x^2$ and $36=6^2$ are squares.
2. Twice the product is $2\cdot x\cdot 6=12x$, which matches the middle term.
3. The middle sign is minus.
A: $(x-6)^2$.
:::

::: mistake
bad: "$x^2+16=(x+4)(x+4)$."
good: $(x+4)^2$ has a middle term: $x^2+8x+16$. A **sum** of squares like $x^2+16$ cannot be factored with real numbers.
:::

::: takeaway
- $a^2-b^2=(a-b)(a+b)$. It needs a minus sign.
- $a^2\pm 2ab+b^2=(a\pm b)^2$.
- A sum of two squares does not factor over the real numbers.
:::

## Putting it together

Use the same order every time.

1. Take out the greatest common factor.
2. Count the terms inside. Two terms: is it a difference of squares?
3. Three terms: is it a perfect square? If not, find $p$ and $q$, or use the ac method when $a$ is not 1.
4. Four terms: group in pairs.
5. Look at each bracket again, and expand to check.

::: example Worked example · more than one step
Q: Factor $2x^3-8x$ completely.
1. The common factor is $2x$: $2x(x^2-4)$.
2. The bracket is a difference of squares.
3. So $x^2-4=(x-2)(x+2)$.
A: $2x(x-2)(x+2)$.
:::

::: example Worked example · where this is used
Q: Simplify $\dfrac{x^2-9}{x-3}$ for $x\neq 3$.
1. Factor the top: $(x-3)(x+3)$.
2. The factor $(x-3)$ appears above and below, and it is not zero, so it cancels.
3. What is left is $x+3$.
A: $x+3$. The same move solves many limits.
:::

::: mistake
bad: "$2x^2-18=(2x-6)(x+3)$, so it is finished."
good: It expands correctly, but $2x-6$ still has a common factor $2$. Factoring completely gives $2(x-3)(x+3)$.
:::

Now try some yourself. Type the answer as a product, for example **(x+1)(x+2)**. Use **^** for a power.

::: widget fpractice
:::

::: takeaway
- Common factor first, then look at the number of terms.
- Keep going until no bracket can be factored again.
- Expand your answer to check it.
:::
