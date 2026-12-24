"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Container } from "../Container";
import { Mascot } from "../Mascot";
import s from "./BuddyBanner.module.css";

export function BuddyBanner() {
  const [demo, setDemo] = useState(false);
  useEffect(() => {
    const id = requestAnimationFrame(() =>
      setDemo(new URLSearchParams(location.search).get("demo") === "lab"),
    );
    return () => cancelAnimationFrame(id);
  }, []);
  return (
    <Container>
      <section className={s.panel} aria-label="Первокурсникам">
        <div className={s.sign}>
          <Mascot />
        </div>
        <div className={s.copy}>
          <h2>Ты первокурсник?</h2>
          <p>Поможем освоиться в Бауманке, разобраться с расписанием и подготовиться к первым занятиям.</p>
        </div>
        <Link href={demo ? "/buddy/?demo=lab" : "/buddy/"}>
          Познакомиться с IU3 Buddy <ArrowRight size={20} aria-hidden="true" />
        </Link>
      </section>
    </Container>
  );
}
