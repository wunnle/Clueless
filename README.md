# Clueless by Sinan

A **non-puzzle version** of the original logic puzzle game **[Clues by Sam](https://cluesbysam.com)**.  
This version removes all logical deductions and focuses on a single question:

> **How long does it take to find and click on all the names if there’s no puzzle involved?**

---

## 🎯 Purpose
The original *Clues by Sam* game is about solving a complex logic puzzle while finding the right people.  
But we wanted to measure something different:  

**If the puzzle was removed, how long would it actually take to locate and click every name on the board?**

This project provides a way to benchmark that.

---

## 🕹 How It Works
- The game **starts automatically** — there’s no manual start button.
- A target name is displayed at the top.
- Click the matching card to “find” that person.
- Correct cards **flip** and are locked.
- When all names are found, a results dialog shows:
  - **Total time taken**
  - **Number of misses**
  - A **copyable score summary**

---

## 🎨 Features
- Based on the **original Clues by Sam UI** — uses the same `common.css` and `mod.css`.
- Four visual themes:
  - `theme-default dark`
  - `theme-acc-1 dark`
  - `theme-default light`
  - `theme-acc-1 light`
- Smooth card flip animations on correct clicks.
- Experiment-focused stats tracking.

---

## 🚀 How to Run
1. Clone or download this repository.
2. Open `index.html` in your browser.
3. The game will start immediately.
4. Try to find and click all the names as fast as possible.
5. Review your stats in the final modal.

---

## 📊 Why We Built This
**Clues by Sam** challenges your logic and deduction skills — but we wanted to isolate one variable:  
**pure visual search speed**.

This project helps us measure:
- How long it takes to find and click all names **without solving clues**.
- How much the logic puzzle adds to total play time in the original game.

---

## 🧑‍💻 Credits
- Original puzzle game: **[Clues by Sam](https://cluesbysam.com)**
- Non-puzzle experimental variant: **Clueless by Sinan**