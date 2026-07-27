"use client";

/* eslint-disable @next/next/no-img-element */

import { useEffect, useMemo, useState } from "react";
import cardsData from "./data/cards.json";

type CardType = "角色" | "锦囊" | "装备" | "阵略" | "统帅" | "兵法";
type AppMode = "cards" | "builder";

type Card = {
  id: string;
  name: string;
  color: string;
  cost: number | null;
  type: CardType;
  image: string;
  series: string;
};

type Filters = {
  search: string;
  color: string;
  cost: string;
  type: string;
};

const cards = cardsData as Card[];
const colors = ["全部", "风", "林", "火", "山", "雷", "阴"];
const types = ["全部", "角色", "锦囊", "装备", "阵略", "统帅", "兵法"];
const costs = ["全部", "1", "2", "3", "4", "5", "6", "7", "8", "无费"];

const colorClass: Record<string, string> = {
  风: "wind",
  林: "forest",
  火: "fire",
  山: "mountain",
  雷: "thunder",
  阴: "shadow",
};

const emptyFilters: Filters = {
  search: "",
  color: "全部",
  cost: "全部",
  type: "全部",
};

function bucketFor(card: Card) {
  if (card.type === "统帅") return "commander";
  if (card.type === "兵法") return "tactics";
  return "main";
}

function FilterBar({
  filters,
  onChange,
}: {
  filters: Filters;
  onChange: (next: Filters) => void;
}) {
  const set = (key: keyof Filters, value: string) =>
    onChange({ ...filters, [key]: value });

  return (
    <section className="filter-panel" aria-label="卡牌筛选">
      <div className="search-line">
        <label className="search-box">
          <span aria-hidden="true">⌕</span>
          <input
            value={filters.search}
            onChange={(event) => set("search", event.target.value)}
            placeholder="搜索卡名"
            aria-label="搜索卡名"
          />
        </label>
        <button
          className="ghost-button"
          onClick={() => onChange(emptyFilters)}
          disabled={Object.entries(filters).every(
            ([key, value]) => value === emptyFilters[key as keyof Filters],
          )}
        >
          重置
        </button>
      </div>

      <div className="filter-row">
        <span className="filter-label">颜色</span>
        <div className="chip-list">
          {colors.map((color) => (
            <button
              key={color}
              className={`chip color-chip ${colorClass[color] ?? ""} ${
                filters.color === color ? "active" : ""
              }`}
              onClick={() => set("color", color)}
            >
              {color !== "全部" && <i aria-hidden="true" />}
              {color}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-row">
        <span className="filter-label">类别</span>
        <div className="chip-list">
          {types.map((type) => (
            <button
              key={type}
              className={`chip ${filters.type === type ? "active" : ""}`}
              onClick={() => set("type", type)}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      <div className="filter-row">
        <span className="filter-label">费用</span>
        <div className="chip-list">
          {costs.map((cost) => (
            <button
              key={cost}
              className={`chip cost-chip ${filters.cost === cost ? "active" : ""}`}
              onClick={() => set("cost", cost)}
            >
              {cost}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}

function DeckMeter({
  label,
  value,
  limit,
}: {
  label: string;
  value: number;
  limit: number;
}) {
  const complete = value === limit;
  return (
    <div className={`deck-meter ${complete ? "complete" : ""}`}>
      <span>{label}</span>
      <strong>
        {value}<small>/{limit}</small>
      </strong>
      <div className="meter-track">
        <i style={{ width: `${Math.min(100, (value / limit) * 100)}%` }} />
      </div>
    </div>
  );
}

export function CardApp() {
  const [mode, setMode] = useState<AppMode>("cards");
  const [filters, setFilters] = useState<Filters>(emptyFilters);
  const [deck, setDeck] = useState<Record<string, number>>({});
  const [deckLoaded, setDeckLoaded] = useState(false);
  const [selected, setSelected] = useState<Card | null>(null);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const saved = window.localStorage.getItem("zmdj-s1-deck");
        if (saved) setDeck(JSON.parse(saved));
      } catch {
        setDeck({});
      }
      setDeckLoaded(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!deckLoaded) return;
    window.localStorage.setItem("zmdj-s1-deck", JSON.stringify(deck));
  }, [deck, deckLoaded]);

  const notify = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2200);
  };

  const filteredCards = useMemo(() => {
    const keyword = filters.search.trim().toLocaleLowerCase("zh-CN");
    return cards.filter((card) => {
      if (keyword && !card.name.toLocaleLowerCase("zh-CN").includes(keyword)) return false;
      if (filters.color !== "全部" && card.color !== filters.color) return false;
      if (filters.type !== "全部" && card.type !== filters.type) return false;
      if (filters.cost === "无费" && card.cost !== null) return false;
      if (
        filters.cost !== "全部" &&
        filters.cost !== "无费" &&
        card.cost !== Number(filters.cost)
      ) {
        return false;
      }
      return true;
    });
  }, [filters]);

  const deckCards = useMemo(
    () =>
      cards
        .filter((card) => deck[card.id])
        .map((card) => ({ card, count: deck[card.id] }))
        .sort((a, b) => a.card.type.localeCompare(b.card.type, "zh-CN")),
    [deck],
  );

  const totals = useMemo(() => {
    const result = { commander: 0, tactics: 0, main: 0 };
    deckCards.forEach(({ card, count }) => {
      result[bucketFor(card)] += count;
    });
    return result;
  }, [deckCards]);

  const addCard = (card: Card) => {
    const bucket = bucketFor(card);
    const sameName = deckCards
      .filter((item) => item.card.name === card.name)
      .reduce((sum, item) => sum + item.count, 0);

    if (bucket !== "tactics" && sameName >= 3) {
      return notify(`同名卡“${card.name}”最多放入 3 张`);
    }
    if (bucket === "commander" && totals.commander >= 1) {
      return notify("统帅区只能放入 1 张牌");
    }
    if (bucket === "tactics" && totals.tactics >= 12) {
      return notify("兵法区已达到 12 张");
    }
    if (bucket === "main" && totals.main >= 40) {
      return notify("主卡组已达到 40 张");
    }

    setDeck((current) => ({ ...current, [card.id]: (current[card.id] ?? 0) + 1 }));
  };

  const removeCard = (card: Card) => {
    setDeck((current) => {
      const next = { ...current };
      if ((next[card.id] ?? 0) <= 1) delete next[card.id];
      else next[card.id] -= 1;
      return next;
    });
  };

  const ready =
    totals.commander === 1 && totals.tactics === 12 && totals.main === 40;

  return (
    <main className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setMode("cards")}>
          <span className="brand-mark">S1</span>
          <span>
            <strong>正面对决</strong>
            <small>离线卡牌工具</small>
          </span>
        </button>

        <nav className="main-nav" aria-label="主导航">
          <button
            className={mode === "cards" ? "active" : ""}
            onClick={() => setMode("cards")}
          >
            卡牌图鉴
          </button>
          <button
            className={mode === "builder" ? "active" : ""}
            onClick={() => setMode("builder")}
          >
            组牌工坊
          </button>
        </nav>

        <button className="deck-shortcut" onClick={() => setMode("builder")}>
          <span>当前卡组</span>
          <strong>{totals.main}/40</strong>
        </button>
      </header>

      {mode === "cards" ? (
        <div className="page-content">
          <div className="page-heading">
            <div>
              <p>S1 全卡池</p>
              <h1>卡牌图鉴</h1>
            </div>
            <span>共收录 {cards.length} 张卡牌</span>
          </div>

          <FilterBar filters={filters} onChange={setFilters} />

          <div className="result-line">
            <strong>{filteredCards.length}</strong> 张符合条件
            {(filters.color !== "全部" ||
              filters.type !== "全部" ||
              filters.cost !== "全部") && (
              <span>
                {filters.color !== "全部" ? filters.color : "全色"} ·{" "}
                {filters.cost !== "全部" ? `${filters.cost}费` : "全费用"} ·{" "}
                {filters.type}
              </span>
            )}
          </div>

          <CardGrid
            cards={filteredCards}
            deck={deck}
            onAdd={addCard}
            onSelect={setSelected}
          />
        </div>
      ) : (
        <div className="builder-layout">
          <section className="builder-catalog">
            <div className="page-heading compact">
              <div>
                <p>精准筛选并加入</p>
                <h1>组牌工坊</h1>
              </div>
              <span>{filteredCards.length} 张可选</span>
            </div>
            <FilterBar filters={filters} onChange={setFilters} />
            <CardGrid
              cards={filteredCards}
              deck={deck}
              onAdd={addCard}
              onSelect={setSelected}
              compact
            />
          </section>

          <aside className="deck-panel">
            <div className="deck-panel-header">
              <div>
                <p>自动保存于本机</p>
                <h2>我的卡组</h2>
              </div>
              <button
                className="ghost-button danger"
                onClick={() => {
                  if (window.confirm("确定清空当前卡组吗？")) setDeck({});
                }}
                disabled={deckCards.length === 0}
              >
                清空
              </button>
            </div>

            <div className="meter-grid">
              <DeckMeter label="统帅" value={totals.commander} limit={1} />
              <DeckMeter label="兵法" value={totals.tactics} limit={12} />
              <DeckMeter label="主卡组" value={totals.main} limit={40} />
            </div>

            <div className={`deck-state ${ready ? "ready" : ""}`}>
              <span aria-hidden="true">{ready ? "✓" : "!"}</span>
              {ready ? "卡组数量符合规则" : "需要 1 统帅、12 兵法和 40 张主卡"}
            </div>

            <div className="deck-list">
              {deckCards.length === 0 ? (
                <div className="empty-deck">
                  <strong>卡组还是空的</strong>
                  <span>从左侧卡池加入卡牌</span>
                </div>
              ) : (
                deckCards.map(({ card, count }) => (
                  <div className="deck-row" key={card.id}>
                    <button className="deck-card-name" onClick={() => setSelected(card)}>
                      <img src={card.image} alt="" />
                      <span>
                        <strong>{card.name}</strong>
                        <small>
                          {card.color} · {card.type}
                          {card.cost !== null ? ` · ${card.cost}费` : ""}
                        </small>
                      </span>
                    </button>
                    <div className="stepper" aria-label={`${card.name}数量`}>
                      <button onClick={() => removeCard(card)} aria-label={`移除一张${card.name}`}>
                        −
                      </button>
                      <strong>{count}</strong>
                      <button onClick={() => addCard(card)} aria-label={`加入一张${card.name}`}>
                        +
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </aside>
        </div>
      )}

      {selected && (
        <div className="modal-backdrop" role="presentation" onClick={() => setSelected(null)}>
          <section
            className="card-modal"
            role="dialog"
            aria-modal="true"
            aria-label={selected.name}
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="modal-close"
              onClick={() => setSelected(null)}
              aria-label="关闭卡牌详情"
            >
              ×
            </button>
            <img src={selected.image} alt={selected.name} />
            <div className="modal-info">
              <span className={`color-badge ${colorClass[selected.color]}`}>
                {selected.color}
              </span>
              <h2>{selected.name}</h2>
              <p>
                {selected.type} · {selected.cost === null ? "无费用" : `${selected.cost} 费`}
              </p>
              <button className="primary-button" onClick={() => addCard(selected)}>
                + 加入当前卡组
              </button>
            </div>
          </section>
        </div>
      )}

      {notice && <div className="toast" role="status">{notice}</div>}
    </main>
  );
}

function CardGrid({
  cards,
  deck,
  onAdd,
  onSelect,
  compact = false,
}: {
  cards: Card[];
  deck: Record<string, number>;
  onAdd: (card: Card) => void;
  onSelect: (card: Card) => void;
  compact?: boolean;
}) {
  if (cards.length === 0) {
    return (
      <div className="empty-result">
        <strong>没有找到符合条件的卡牌</strong>
        <span>试试调整颜色、类别、费用或卡名</span>
      </div>
    );
  }

  return (
    <div className={`card-grid ${compact ? "compact-grid" : ""}`}>
      {cards.map((card) => (
        <article className="card-tile" key={card.id}>
          <button className="card-image-button" onClick={() => onSelect(card)}>
            <img src={card.image} alt={card.name} loading="lazy" />
            <span className={`card-color ${colorClass[card.color]}`}>{card.color}</span>
            {deck[card.id] ? <strong className="in-deck">×{deck[card.id]}</strong> : null}
          </button>
          <div className="card-caption">
            <button onClick={() => onSelect(card)}>
              <strong title={card.name}>{card.name}</strong>
              <small>
                {card.type} · {card.cost === null ? "无费" : `${card.cost}费`}
              </small>
            </button>
            <button
              className="add-button"
              onClick={() => onAdd(card)}
              aria-label={`加入${card.name}`}
              title="加入卡组"
            >
              +
            </button>
          </div>
        </article>
      ))}
    </div>
  );
}
