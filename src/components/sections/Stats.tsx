import { STATS } from "@/config/site";
import { Counter } from "@/components/text/Counter";

export function Stats() {
  return (
    <section className="stats" aria-label="Portfolio statistics">
      {STATS.map((stat) => (
        <div className="stat" key={stat.label}>
          <div className="stat-number display">
            {"text" in stat ? stat.text : <Counter value={stat.value} decimals={stat.decimals} pad={stat.pad} />}
          </div>
          <div className="stat-label label">{stat.label}</div>
        </div>
      ))}
    </section>
  );
}
