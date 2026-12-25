---
title: What a screening model should never decide alone
summary: Software can organize the evidence in a pile of job applications. The moment it starts closing doors by itself, the risk changes.
topic: Machine learning
date: 2026-12-22
picture: ./door.jpg
pictureText: A dark green door kept open by a small wooden wedge. A strip of light falls through the gap.
pictureMade: true
---
A recruiter with four hundred applications and one afternoon is going to miss people. That is arithmetic, and it is a good reason to want help from software. But there is a line between helping a recruiter read and rejecting a candidate, and a hiring system should be designed around that line from the first sketch.

## Organizing is not judging

A model can reasonably collect evidence. It can find where a CV mentions a required licence, notice that "bookkeeping" and "accounts preparation" describe similar work, and point out that someone in last year's database fits this year's role. Each of those can be checked in seconds by the person reading.

Rejection is different. When a system removes somebody from the process without a human look, its mistakes become invisible. Nobody complains about the strong candidate they never saw. The error rate can be terrible for years and the dashboard will still be green.

## Old decisions make poor teachers

It is tempting to train a model on past hiring: here are the people we chose, find more like them. The model will do exactly that, including the parts you would not defend in public. If one university or one neighbourhood was favoured, it will learn to favour it, and it will do so through details that look harmless.

A better starting point is the job itself. Set out the criteria in writing, ask the system to look for evidence of each one, and keep name, photo, age, gender and similar details away from the matching step.

## Four rules worth writing into the contract

- **Every suggestion carries its reasons.** If the system cannot say why, it should not say.
- **People can see who was ranked low.** Recruiters should sample the bottom of the list regularly, not only the top.
- **Someone is answerable.** A named person owns the shortlist. "The system decided" is not an answer to a candidate.
- **Results are checked by group.** Compare outcomes across groups on a schedule, and act when they drift apart.

We are working through these same questions in our own Recruitment Intelligence Engine, which is still in development. They are harder than the matching. They also decide whether the product deserves to exist.
