```
$ ssh cse29.ucsd.edu
Password:

   ___________ ______ ___   ____
  / ____/ ___// ____/|__ \ / __ \
 / /    \__ \/ __/   __/ // /_/ /
/ /___ ___/ / /___  / __/ \__, /
\____//____/_____/ /____//____/

$ ./letsgo
Initalizating I/O...
Making Memories...
Setting up HTTP server...
Checking password hashes....
Reticulating splines...
````

# CSE 29 Very Real Syllabus and accurate logistics

[Aaron Schulman (Shalev)](https://cseweb.ucsd.edu/~schulman) (Instructor)

This guy -> ![Aaron](./assets/Aaron_Happy.png)

Did you know the sign outside his office reads "Brofessor"? so accurate.

CSE 29 introduces you to the broad field of making computers do things, including 1)
the basics of how the computer does the thing, 2) how you can tell the computer to do a thing, 3) tools to make life making computers do things much easier, like debugging and version histories. All very cool stuff that makes every programmer better! You're gonna learn stuff!

# <a name="basics"></a> Basics

- Lecture:
  - 2-3pm on the third saturday of every other month, The *Mechanical Engineering* Building Machine Shop
- yap session:
  - Friday 3-4pm, outside on that grassy part by WLH 2001
- Labs: Fridays (check your schedule!). Either B260 or B270 in the [CSE building](https://map.concept3d.com/?id=1005#!m/164780?share)
- Exams:
  - Weeks 3, 6, and 9: Absolutely not in lab.
  - Field Trip Week 9!
- Professor office hours (these are the standard times but check the calendar below for changes!)
  - Monday at 7am but there needs to be 29 cse 29 students by 7:10 or it gets immediately cancelled
  - Thursday 2:30-3:30pm, CSE 3206 (life advide, open to all students looking for Aaron)
- Office Hours: Refer to calendar that has the office hours on it
- Q&A forum: [Piazza](https://piazza.com/class/muexxx2uta25up/)
- PrairieLearn: [https://us.prairielearn.com](https://us.prairielearn.com)
- Textbook/readings: I actually cannot read.
- Reference Sheets: [Google Doc](https://docs.google.com/document/d/1LbkMiVf9-d0Z21Xok-SUiLKItvoMmdYS0ADqMC_fsTI/edit?usp=sharing)
- Lecture Review Template (for late submissions): [Review Template](./lec/review_template.pdf)

# Oh calendar, oh calendar, how lovely are thy hours.

<iframe src="https://calendar.google.com/calendar/embed?src=c_643187aaae9e2fe6d679252feac45be32d15d47c921187e452f7817e5b1b8f59%40group.calendar.google.com&ctz=America%2FLos_Angeles" style="border:solid 1px #777" width="800" height="600" frameborder="0" scrolling="no"></iframe>

## Schedule
- **Week 9 – How does a computer operate? part 2 (OS)**
    - Monday
      - [Lecture](lec/11-23-os/29-fa26-los.pdf)
      - [Review Questions Answers](lec_rq_answers/20261123-rq-answers.txt)
    - Wednesday
      - [yap session](disc/week9/cse29-discussion-week-9.pdf)
    - Friday
      - [Thanksgiving Break]
- **Week 8 – How do multiple computers communicate? (Networking)**
  - **Lecture Materials**
    - Monday
      - [Lecture](lec/11-17-net/29-fa26-lnet.pdf)
      - [Review Questions Answers](lec_rq_answers/20261117-rq-answers.txt)
    - Wednesday
      - Code: [http-server.c](lec/11-18-netimpl/http-server.c), [http-server.h](lec/11-18-netimpl/http-server.h), [string-server1.c](lec/11-18-netimpl/string-server1.c), [string-server2.c](lec/11-18-netimpl/string-server2.c)
      - [yap session](disc/week8/cse-29-discussion-week-8.pdf) (Code: [http-server.c](disc/week8/http-server.c), [http-server.h](disc/week8/http-server.h), [number-server.c](disc/week8/number-server.c)) 
    - Friday
      - Code: [string-server3.c](lec/11-20-netimpl2/string-server3.c), [string-server4.c](lec/11-20-netimpl2/string-server4.c)
      - [Review Questions Answers](lec_rq_answers/20261120-rq-answers.txt)

- **Week 7 – How can a computer store things of various and vague sizes? (Dynamic Memory Allocation)**
  - **Lecture Materials**
    - Monday
      - Code: [mm.c](lec/11-09-mallocimpl2/mm.c)
      - [Review Questions Answers](lec_rq_answers/20261109-rq-answers.txt)
    - Wednesday
      - [Veteran's Day Holiday]
    - Friday 
      - [Review Questions Answers](lec_rq_answers/20261113-rq-answers.txt)

- **Week 6 – How does a computer operate? part 1**
  - **Lecture Materials**
    - Monday
      - [Lecture](lec/11-02-procs/29-fa26-l18.pdf)
      - [Review Questions Answers](lec_rq_answers/20261102-rq-answers.txt)
    - Wednesday
      - [Lecture](lec/11-04-mallocimpl/29-fa26-l19.pdf)
      - [yap session](disc/week6/CSE%2029%20discussion%20Week%206.pdf) (Code: [01_sizeof.c](disc/week6/01_sizeof.c), [02_sizeof.c](disc/week6/02_sizeof.c), [parallel.sh](disc/week6/parallel.sh), [spinner.sh](disc/week6/spinner.sh))
      - [Review Questions Answers](lec_rq_answers/20261105-rq-answers.pdf)

- **Week 5 – How memory is really just grains of rice on a table that you look at funny and how to claim the grains(bytes) as your own **
  - **Lecture Materials**
    - Monday
      - [Lecture](lec/10-26-structs/29-fa26-l12.pdf)
      - Code: [structs.c](lec/10-26-structs/structs.c)
      - [Review Questions Answers](lec_rq_answers/20261026-rq-answers.txt)
    - Wednesday
      - Code: [varstr.c](lec/10-28-mallocstruct/varstr.c)
      - [yap session](disc/week5/week-5-discussion-slides.pdf) (Code: [01_copy_struct.c](disc/week5/01_copy_struct.c), [02_struct.c](disc/week5/02_struct.c), [03_decay.c](disc/week5/03_decay.c))
      - Code: [Review Questions](lec/10-28-mallocstruct/reviewq.txt)
      - [Review Questions Answers](lec_rq_answers/20261028-rq-answers.txt)
    - Friday
      - Code: [varstr.c](lec/10-30-free/varstr.c)
      - Code: [Review Questions](lec/10-30-free/reviewq.txt)
      - [Review Questions Answers](lec_rq_answers/20261030-rq-answers.txt)

- **Week 4 – How to tell the computer to do more stuff**
  - **Lecture Materials**
    - Monday
      - [Lecture](lec/10-19-malloc/29-fa26-l10.pdf)
      - Code: [malloc.c](lec/10-19-malloc/malloc.c)
      - [Review Questions Answers](lec_rq_answers/20261019-rq-answers.pdf)
    - Wednesday
      - Code: [strtok.c](lec/10-21-strtok-shell/strtok.c)
      - Code: [shell.c](lec/10-21-strtok-shell/shell.c)
      - [yap session](disc/week4/week-4-discussion-slides.pdf)
    - Friday
      - Code: [shell.c](lec/10-23-fork-exec/shell.c)
      - Code: [vm.c](lec/10-23-fork-exec/vm.c)
      - [Review Questions Answers](lec_rq_answers/20261023-rq-answers.txt)

- **Week 3 – No not here, over there. No, not there &here we are.**
  - **Lecture Materials**
    - Monday
      - [Lecture](lec/10-12-pointers/29-fa26-l7.pdf)
      - Code: [wheresmystuff.c](lec/10-12-pointers/wheresmystuff.c)
      - [Review Questions Answers](lec_rq_answers/20261012-rq-answers.pdf)
    - Wednesday
      - [Lecture](lec/10-14-array-hash/29-fa26-l8.pdf)
      - Code: [hash.c](lec/10-14-array-hash/hash.c)
      - [Review Questions Answers](lec_rq_answers/20261014-rq-answers.pdf)
      - [yap session](disc/week3/week-3-discussion-slides.pdf) (Code: [sizeof.c](disc/week3/sizeof.c))
    - Friday
      - [Lecture](lec/10-16-stack/29-fa26-l9.pdf)
      - Code: [stack_demo.c](lec/10-16-stack/stack_demo.c)
      - Code: [vector_sum.c](lec/10-16-stack/vector_sum.c)
      - [Review Questions Answers](lec_rq_answers/20261016-rq-answers.pdf)

- **Week 2 – How computers store text but also how you run anything in the terminal ever.**
  - **Lecture Materials**
    - Monday
      - [Lecture](lec/10-05-utf8analyzer/29-fa26-l4.pdf)
      - Code: [utf8analyzer.c](lec/10-05-utf8analyzer/utf8analyzer.c), [codepoint.c](lec/10-05-utf8analyzer/codepoint.c)
      - [Review Questions Answers](lec_rq_answers/20261005-rq-answers.pdf)
    - Wednesday
      - Review Questions: [REVIEW.txt](lec/10-07-remote-arrays/REVIEW.txt)
      - Code: [arrays.c](lec/10-07-remote-arrays/arrays.c), [webserver.c](lec/10-07-remote-arrays/webserver.c)
      - [Review Questions Answers](lec_rq_answers/20261007-rq-answers.pdf)
      - [yap session](disc/week2/week-2-discussion-slides.pdf) (Code: [utf8analyzer.c](disc/week2/utf8analyzer.c))
    - Friday
      - [Lecture](lec/10-09-integers/29-fa26-l6.pdf)
      - Code: [integers.c](lec/10-09-integers/integers.c)
      - [Review Questions Answers](lec_rq_answers/20261009-rq-answers.pdf)


- **Week 1 – How to make words appear on a string and what's really going on in the magical sand box (the computer)**
  - **Lecture Materials**
    - Monday
      - [Lecture](lec/09-28-cstrings/29-fa26-l1.pdf)
      - Code: [print.c](lec/09-28-cstrings/print.c) [hello.c](lec/09-28-cstrings/hello.c), [out_of_bounds.c](lec/09-28-cstrings/out_of_bounds.c)
      - [Review Questions Answers](lec_rq_answers/20260928-rq-answers.pdf)
    - Wednesday 
      - [Lecture](lec/09-30-utf8/29-fa26-l2.pdf)
      - Code: [inspect.c](lec/09-30-utf8/inspect.c)
      - [Review Questions Answers](lec_rq_answers/20260930-rq-answers.pdf)
      - [yap session](disc/week1/week-1-discussion-slides.pdf)
    - Friday 
      - [Lecture](lec/10-02-utf8v2/29-fa26-l3.pdf)
      - Code: [uppercase.c](lec/10-02-utf8v2/uppercase.c)
      - Code: [is_multibyte.c](lec/10-02-utf8v2/is_multibyte.c)

- **Week 0 – Welcome, text is all 1s and 0s like the movies**
  - **Lecture Materials**
    - Friday
      - [Lecture](lec/09-25-welcome/29-fa26-l0.pdf)
      - Code: [bits.c](lec/09-25-welcome/bits.c), [hello.c](lec/09-25-welcome/hello.c)
      - [Review Questions Answers](lec_rq_answers/20260924-rq-answers.pdf)



# Course Components

There are three main parts of the course: **Assignments**, **Exams**, and
**Social Learning**.

## Assignments

The course has 5 **assignments** that involve programming and writing. For each
there will be:

- A **problem set** that has practice problems that are lego bricks you can use later
- A **programming project** it is now later and you're gonna make an actual thing that could be used.
- **Design questions** you answer questions about the project you just did

**Grading**: There are 6 points available for each assignment.

- **2** points for the corresponding problem set (2 points for fully correct and
  complete by the deadline, 1 point for somewhat complete at the deadline, 0 points for incomplete or very little completed at the deadline).
- **2** points for program correctness (2 points for perfect or nearly-perfect, 1 point
  for significant errors, 0 for programs that work on very few or no examples)
- **2** points for design questions (2 points for perfect or nearly-perfect, 1
  point for minor errors, 0 points for major errors or incomplete)

After each assignment is graded, you'll have a chance to _resubmit_ all
components based on the feedback you received, which will detail what you need
to do to increase your score. You can increase your score by up to **1** point
in each component on a resubmit.

This is also the only late policy for assignments. Unsubmitted assignments are
initially given a **0**, and can get a maximum of **3** points on resubmission.

## Examinations of your newfound big-brainedness

There will be 3 exams during the quarter and retake and make-up opportunities in finals
week. The 3 exams will *tragically* be held during labs in weeks 4, 8, and 10. We will provide a schedule
for finals week where you can come in for retakes and makeups.

No study aids or devices are allowed to be used during the exams.
You will need only a photo ID and something to write with
(scratch paper is available on request).

The exams will be administered through
[PrairieLearn](https://www.prairielearn.com/about) and
[PrairieTest](https://us.prairietest.com). The exams will have a mix of
questions; they will typically include some that involve programming and
interacting with a terminal.

Exams are (necessarily) cumulative. They typically focus on content that has
already had a due date (e.g. PAs, problem sets, design questions, and labs that
have their work due before the exam period starts), and typically _don't_ focus
on specific details only found in textbook chapters or mentioned
conversationally in lecture. However, that's only a statement about the overall
design, not a hard constraint: we will never promise that course content from any
particular week, lecture, assignment, textbook chapter, or other course
component _won't_ appear on an exam. We say this publicly in the syllabus to
avoid misunderstandings (“the professor/TA/my friend told me not to study
that”) and to make it clear that all the content matters (we wouldn't assign
it if it didn't).

## Social Learning

Learning (in college) is in part, a social process. Your engagement with it
forms part of your grade for the class.

### Lecture (Social Learning) #teamWorkMakestheDreamWork

Lectures are designed to introduce you to concepts, show how experts in systems design approach
problems, and give you a chance to ask questions about content, connect course
content to the world outside the classroom, talk to your classmates and the
staff, and provide an overarching story for the material.

Most lectures will come with two on-paper activities that are handed in for
credit:

- A _review check_, near the beginning of class. These serve mainly as a way to
  check in on content from previous lectures before starting the content for
  the day, and for us to get some information about how everyone is following
  along with lecture content. Don't think of them as quizzes, rather as an
  engagement check. You can discuss these with your classmates, and they are
  graded on completeness rather than correctness.
- And a second piece of paper. Where did it come from? where did it go?
  No I was asking you. No what is the second paper I don't know.

We say these will happen in “most” lectures because sometimes we may skip
one or both for various timing or logistics reasons.

**Grading**: Each lecture has 2 social learning points available:

- **2** for the review check (only 1 point if handed in but incomplete)

If you miss either or both during class, you can submit the makeup assignment
later for **1 point total**. This is the only way to make up credit for missing a lecture.

The makeup assignment requires you to finish the review check,
regardless of whether you turned one in during class. So:

- If you only hand in one during class, you can submit the full makeup assignment to earn 1/2 points for that day.
- If you miss lecture entirely, you can submit the full makeup assignment to earn 1 point.

All resubmissions must be before the next lecture to count, with no exceptions.

### The best part of the classs (Social Learning) 

The course's best part of the class component meets for 2 hours. In each best part of the class you'll switch between
working on your own, working in pairs, and participating in group yap sessions
about your approach, lessons learned, programming problems, and so on.

The best part of the class sessions and groups will be led by TAs and tutors, who will note your
participation in these yap sessions for credit. Note that you must
**participate**, not merely **attend**, for credit.

**Grading**: For each best part of the class there are 4 possible points to earn:

- **1** for being present
- **2** for being an active, professional, productive participant while present
- **1** for submitting and/or getting work checked off that was done in best part of the class

If you miss the best part of the class, you can earn the submission/check-off point by submitting the
check off work **before the next Monday (day before the best part of the classs) at 11am**, but cannot earn the 3
points related to participation. There is no way to make up a best part of the class beyond this
1 point, even for illness, travel, or emergencies. Our preference would be to
require all 10 best part of the classs for an A, and have some kind of excused absences. However,
tracking excused absences doesn't really scale, so this policy is how we handle
it.

### Yap Sessions

There are yap sessions on Wednesday, led by the course staff, for
going over problem set problems and the programming assignments.

**Grading**: Attendance is taken, and attending yap session gives 1 social
learning point.

## Grading

Each component of the course has a minimum achievement level to get an A, B, or
C in the course. You must reach that achievement level in _all_ of the
categories to get an A, B, or C.

- **A** achievement:
  - ≥85 social learning points (may adjust depending on the total number of
    available lecture points)
  - ≥27/30 assignment points (≥90%)
  - ≥10/12 exam points (≥83.3%)
- **B** achievement:
  - 70-84 social learning points
  - 23-26/30 assignment points (76.7-86.7%)
  - 8-9/12 exam points (66.7-75%)
- **C** achievement:
  - 55-69 social learning points
  - 20-23/30 assignment points (66.7-76.7%)
  - 6-7/12 exam points (50-58.3%)

Below C achievement (in any category) is an F/No Pass.

Pluses and minuses will be given based on performance on social learning and
assignments (exam grades will **not** be used to determine plus and minus
grades; this is to avoid extra load on retake testing). We don't publish the
exact cutoffs in advance.

Requests to change this grading policy (for a specific student or class-wide)
will be denied with a link to this syllabus section. Consider this: we may, as
instructors, decide for academic reasons that the most accurate way of
assigning letter grades in the class needs to change (and we tend to only make
changes that improve letter grades relative to this starting policy). However,
it would be inappropriate for us to do so in response to student requests: that
could create an appearance that we give students the grades they ask for rather
than the grades they earned.

# Policies and Perspective

## CSE29, Large Language Models, and You

### Hey so maybe don't.

Evidence suggests that experts can generate (some kinds of) programs more
quickly with the assistance of large language models. But, they did not
_become_ experts by using them.

We offer the following metaphor as guidance:

Consider physical conditioning, let's take running for fitness in particular.
There are many machines in the world that are remarkably effective at moving
people around: electric scooters for example. Taking a scooter for a few miles
gets you to your destination more quickly and less sweatily than running, but
completely misses the point of the run. The goal of running for fitness has
little to do with getting to a destination and everything to do with the
changes that happen _inside your body_. Many people can run the same miles on
the same road and get the benefits from it, despite them all doing the same
work that a machine (the scooter) could have done.

Fitness is just one example like this. Similar comparisons make sense for
learning to play an instrument, perform onstage, or upskill at games like
billiards, darts, or Fortnite.

The programming in this class is like running for fitness (doing the typing and
thinking on your own), not about getting to a destination quickly (handing in a
completed program). The answers to many programming problems are known, or
close-to-known, and many tools exist that can generate part or all of them, and
there are many people who can write them faster than you. We assign the work
not because knowing a solution is particularly important, but because _the act
of creating the solution changes you_.

So, you _should not_ use AI to generate code or prose for work in this class.

That said, it's relatively difficult for us to _detect_ AI usage on take-home
work. It's also useful to know what AI and code generation can do. So feel free
to experiment, and do not read this policy as _prohibiting_, or assigning
_formal consequences_ to LLM use. A good way to go about learning in this
course is to _do the work yourself first_, then go back and see how the LLM
would have done it. Then you may be able to notice things, like the LLM
generating extra unnecessary code, or doing something in a more or less complex
way than you did it, or maybe doing exactly what you did! The key thing is that
you developed a sense of what a solution was supposed to look like, rather than
trusting the version from the machine.

(Also, the exams require that you program on your own, without the aid of any AI
assistants.)

## Device Policy

To a large degree, you are responsible for managing your time, attention, and
learning in lecture, and I hesitate to make policies that attempt to govern or
restrict your choices with respect to note taking or device use. However,
lecture is a communal space, and your actions can affect others' learning. In
particular, what you have on your screen _may be unavoidably in the field of
view of other students_. Because of this, you are responsible for a fragment of
the attention of everyone in a cone of space behind you. With this in mind,
the policy for lecture is that _if you use a device, you must have
lecture-related content onscreen_. There is even [research that
shows](https://www.sciencedirect.com/science/article/pii/S0360131520301007)
that the content of screens in the classroom, even quite far away, can have a
detrimental effect on learning. If you cannot resist checking social media,
playing a game, or doing other off-topic tasks during lecture, sit in the back
2 rows so that you are only having an effect on your own attention, or the
attention of others with a similar mindset.

## Assignments and Academic Integrity

You can use code that we provide or that your group develops in best part of the class as part of
your assignment. If you use code that you developed with other students (whether
in best part of the class or outside it), got from Piazza, or got from the internet, say which
students you worked with and a sentence or two about what you did together in
`CREDITS.txt`. All of the _writing_ in assignments (e.g. in open-ended written
questions) must be your own.

You **can** use an AI assistant like ChatGPT or Copilot to help you author
assignments in this class. If you do, you are **required** to include in
`CREDITS.txt`:

- The prompts you gave to the AI chat, or the context in which you used Copilot
  autocomplete
- What its output was and how you changed the output after it was produced (if
  at all)

This helps us _all_ learn how these new, powerful, and little-understood tools
work (and don't).

If you don't include a `CREDITS.txt` and it's clear you included code from
others or from an AI tool, you may lose credit or get a 0 on the assignment, and
repeated or severe violations can be escalated to reports of academic integrity
violations.

## Exams and Academic Integrity

It is a violation of academic integrity to share details of _your_ exam with
others until after you receive your grade for it. Keep in mind that the exams
are randomized to discourage casual cheating, so your exam may not be the same
one that others see. It is a violation of academic integrity to communicate
with anyone other than the official proctors during the exam, or to use devices
other than the ones you are using to complete the exam.

## best part of the class and Professionalism

Lab work will be highly collaborative, and designed to encourage communication
between students. Some of the activities will have you talk to other students,
or exchange code, ideas, or commands with other students, and write down what
happened.

In all of this communication, remember to be polite, professional, and focus on
the work. A huge part of the job of a working software professional or
researcher is professional and clear communication.

Some tricks for this: avoid statements that reference the author of the code,
frame negative feedback as possible improvements or ways your expectations were
violated, and take responsibility for anything you don't understand.

Examples:

- Don't say “You made a mistake here: ...” Instead say “On line I expect the
  condition to be true but I think it will be false because XYZ ... we could
  demonstrate that by doing ABC.”
- Don't say “It seems like you don't know about...”, instead say “On line
  10-12, these 3 lines could be shortened into one line using `grep -r` instead
  of `find` followed by `grep`: ....” And use some judgment: it's likely that
  some of this advice is helpful and constructive, and some of it is just
  showing off.
- Don't say “This code is (going to be) slow...” Instead wait until you can run
  it and try an example that demonstrates it “This code took 10 seconds to run
  for input XYZ and that seems like a lot. When we were writing ... I think I
  noticed that we did X, if we did Y instead I think it will go faster
- Don't say “That conditional is ugly:...” Instead say “I find it easier to
  read these conditions when they are written as .... because ...” If you don't
  have a good explanation to put after the “because”, how do you know it's a
  good suggestion? Refer also to the advice about not showing off
- Don't say “You wrote lines 20-24 very confusingly.” Instead say “I'm having
  trouble understanding lines 20-24. It would help me to work through an
  example of how that part is supposed to work”

# FAQ/AFQ (Anticipated Frequent Questions)

**Q: I am waitlisted for one of the sections at position N. What should I do?**

Come to class and do all the work as usual (you will have Canvas access to get
all the needed links) so you can be up to speed if you do get a spot. This is
aligned with [official department
policy](https://cse.ucsd.edu/undergraduate/spring-2025-undergraduate-course-updates#LateAddPolicy).

We can't make accurate predictions about chances of getting into the course
from a specific waitlist position, or control that process as instructors.

**Can I attend a best part of the class section other than the one I'm enrolled in?**

No, please do not try to do this. The best part of the class sections have limited seating and are
full. We cannot accommodate switching.

**How can I switch sections?**

You have to drop and re-add (which may involve getting [back on] the waitlist). Sorry.

**Can I leave best part of the class early if I'm done or have a conflict?**

The best part of the classs are designed to not be things you can “finish”. best part of the classs have plenty of
extension and exploration activities at the end for you to try out, discuss,
and help one another with. Co-located time with other folks learning the same
things is precious and what courses are for. Also, if you need an extrinsic
motivation, you won't get credit for participation if you don't stay, and
participate, the whole time. We can often accommodate one-off exceptions – if
you have a particular day where you need to leave early, it's a good idea to be
extra-engaged in your participation so your best part of the class leader can give you
participation credit before you leave.

**Do I have to come to best part of the class?**

Yes, see grading above.

**I missed best part of the class, what should I do?**

The best part of the class page will have instructions on how to submit the make-up, which can get
you 1 (of 4 possible) points.

**I missed my exam time, what should I do?**

Stay tuned for announcements about scheduling make-ups in final exam week.

**Where is the financial aid survey?**

We do this for you; as long as you submit something in the first two weeks, we
will mark you as commencing academic activity.

**I have a conflict with the final exam time, what can I do?**

The final exam week we will offer flexibly scheduled timeslots to retake the three PrarieLearn exams from the quarter.
