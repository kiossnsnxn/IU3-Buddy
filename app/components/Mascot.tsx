import { Sparkle } from "lucide-react";
import css from "./Mascot.module.css";
export function Mascot() {
  return (
    <div className={css.mascot} aria-hidden="true">
      <Sparkle className={css.starA} strokeWidth={1.3} fill="currentColor" />
      <Sparkle className={css.starB} strokeWidth={1.3} fill="currentColor" />
      <div className={css.robot}>
        <div className={css.aerial} />
        <div className={css.ears} />
        <div className={css.head}>
          <div className={css.visor}>
            <span />
            <i />
            <span />
          </div>
        </div>
      </div>
    </div>
  );
}
