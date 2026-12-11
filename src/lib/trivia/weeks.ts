/** All weekly trivia questions (heavy: only the trivia games load this). */
import week1 from "@/lib/trivia/week1";
import week2 from "@/lib/trivia/week2";
import week3 from "@/lib/trivia/week3";
import week4 from "@/lib/trivia/week4";
import week5 from "@/lib/trivia/week5";
import week6 from "@/lib/trivia/week6";
import week7 from "@/lib/trivia/week7";
import week8 from "@/lib/trivia/week8";
import type { WeekPack } from "@/lib/trivia/types";

export const WEEKS: WeekPack[][] = [week1, week2, week3, week4, week5, week6, week7, week8];
