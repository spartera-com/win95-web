import { useState, useCallback } from 'react'
import { C, FONT } from '../utils/theme'

// ── Deck helpers ──────────────────────────────────────────────────────────────
const SUITS  = ['S','H','D','C']
const RANKS  = ['','A','2','3','4','5','6','7','8','9','10','J','Q','K']
const SUIT_S = { S:'♠', H:'♥', D:'♦', C:'♣' }
const isRed  = s => s === 'H' || s === 'D'

function makeDeck() {
  return SUITS.flatMap(suit => Array.from({length:13}, (_,i) => ({ suit, rank:i+1, up:false })))
}

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length-1; i > 0; i--) {
    const j = Math.floor(Math.random()*(i+1));
    [a[i],a[j]] = [a[j],a[i]]
  }
  return a
}

function initGame() {
  const deck = shuffle(makeDeck())
  const tableau = Array.from({length:7}, () => [])
  let di = 0
  for (let col = 0; col < 7; col++) {
    for (let row = 0; row <= col; row++) {
      tableau[col].push({ ...deck[di++], up: row === col })
    }
  }
  return {
    stock: deck.slice(di).map(c => ({...c, up:false})),
    waste: [],
    foundations: [[],[],[],[]],  // S H D C
    tableau,
    selected: null,
    moves: 0,
    won: false,
  }
}

// ── Move validation ───────────────────────────────────────────────────────────
const canToTableau = (card, pile) => {
  if (pile.length === 0)   return card.rank === 13
  const top = pile[pile.length-1]
  return top.up && isRed(card.suit) !== isRed(top.suit) && card.rank === top.rank - 1
}

const foundationIdx = (card, foundations) =>
  foundations.findIndex((f,i) => SUITS[i] === card.suit)

const canToFoundation = (card, foundation) => {
  if (foundation.length === 0) return card.rank === 1
  const top = foundation[foundation.length-1]
  return card.suit === top.suit && card.rank === top.rank + 1
}

// ── Card component ────────────────────────────────────────────────────────────
const CARD_W = 56, CARD_H = 80

function Card({ card, selected, onClick, style = {} }) {
  const red = isRed(card.suit)
  const rank = RANKS[card.rank]
  const suit = SUIT_S[card.suit]

  if (!card.up) {
    return (
      <div
        onClick={onClick}
        style={{
          width: CARD_W, height: CARD_H,
          background: 'repeating-linear-gradient(45deg,#0a3a8a,#0a3a8a 4px,#1252bb 4px,#1252bb 8px)',
          border: '1px solid #002', borderRadius: 4,
          cursor: 'default', flexShrink: 0,
          ...style,
        }}
      />
    )
  }

  return (
    <div
      onClick={onClick}
      style={{
        width: CARD_W, height: CARD_H,
        background: '#fff',
        border: selected ? '2px solid #000080' : '1px solid #888',
        borderRadius: 4,
        cursor: 'default', flexShrink: 0,
        display: 'flex', flexDirection: 'column',
        justifyContent: 'space-between',
        padding: '2px 3px',
        boxShadow: selected ? 'inset 0 0 0 1px #000080' : 'none',
        ...style,
      }}
    >
      <div style={{ fontFamily: FONT, fontSize: 12, fontWeight: 'bold', color: red?'#cc0000':'#000', lineHeight:1 }}>
        {rank}{suit}
      </div>
      <div style={{ fontFamily: FONT, fontSize: 18, color: red?'#cc0000':'#000', textAlign:'center', lineHeight:1 }}>
        {suit}
      </div>
      <div style={{ fontFamily: FONT, fontSize: 12, fontWeight:'bold', color: red?'#cc0000':'#000', lineHeight:1, transform:'rotate(180deg)', alignSelf:'flex-end' }}>
        {rank}{suit}
      </div>
    </div>
  )
}

function EmptyPile({ label, onClick, style = {} }) {
  return (
    <div
      onClick={onClick}
      style={{
        width: CARD_W, height: CARD_H,
        border: '1px dashed #006060',
        borderRadius: 4,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        color: '#006060', fontSize: 10, fontFamily: FONT,
        cursor: 'default', flexShrink: 0,
        ...style,
      }}
    >
      {label}
    </div>
  )
}

// ── Main game ─────────────────────────────────────────────────────────────────
export default function Solitaire() {
  const [game, setGame] = useState(initGame)

  const update = useCallback(fn => {
    setGame(g => {
      const next = fn({...g,
        stock:       [...g.stock],
        waste:       [...g.waste],
        foundations: g.foundations.map(f=>[...f]),
        tableau:     g.tableau.map(p=>[...p]),
      })
      // Flip top tableau cards
      next.tableau.forEach(pile => {
        if (pile.length > 0 && !pile[pile.length-1].up) pile[pile.length-1].up = true
      })
      // Check win
      next.won = next.foundations.every(f => f.length === 13)
      return next
    })
  }, [])

  // ── Click handlers ──────────────────────────────────────────────────────────
  const clickStock = () => {
    update(g => {
      if (g.stock.length === 0) {
        // Flip waste back to stock
        g.stock = [...g.waste].reverse().map(c=>({...c,up:false}))
        g.waste = []
      } else {
        g.waste.push({ ...g.stock.pop(), up:true })
      }
      g.selected = null
      return g
    })
  }

  const select = (from, pileIdx, cardIdx) => {
    setGame(g => ({ ...g, selected: { from, pileIdx, cardIdx } }))
  }

  const deselect = () => setGame(g => ({ ...g, selected: null }))

  const tryMove = useCallback((targetFrom, targetPileIdx) => {
    update(g => {
      const sel = g.selected
      if (!sel) return g

      // Get the card(s) being moved
      let cards = []
      if (sel.from === 'waste') {
        cards = [g.waste[g.waste.length-1]]
      } else if (sel.from === 'tableau') {
        cards = g.tableau[sel.pileIdx].slice(sel.cardIdx)
      } else if (sel.from === 'foundation') {
        cards = [g.foundations[sel.pileIdx][g.foundations[sel.pileIdx].length-1]]
      }
      if (cards.length === 0) { g.selected = null; return g }

      const card = cards[0]

      // Moving to foundation
      if (targetFrom === 'foundation') {
        const fi = foundationIdx(card, g.foundations)
        if (fi === -1 || cards.length > 1) { g.selected = null; return g }
        if (!canToFoundation(card, g.foundations[fi])) { g.selected = null; return g }
        // Remove from source
        if (sel.from === 'waste')      g.waste.pop()
        else if (sel.from === 'tableau') g.tableau[sel.pileIdx].splice(sel.cardIdx)
        else if (sel.from === 'foundation') g.foundations[sel.pileIdx].pop()
        g.foundations[fi].push(card)
        g.moves++
        g.selected = null
        return g
      }

      // Moving to tableau
      if (targetFrom === 'tableau') {
        const targetPile = g.tableau[targetPileIdx]
        if (!canToTableau(card, targetPile)) { g.selected = null; return g }
        if (sel.from === 'waste')      g.waste.pop()
        else if (sel.from === 'tableau') g.tableau[sel.pileIdx].splice(sel.cardIdx)
        else if (sel.from === 'foundation') g.foundations[sel.pileIdx].pop()
        g.tableau[targetPileIdx].push(...cards)
        g.moves++
        g.selected = null
        return g
      }

      g.selected = null
      return g
    })
  }, [update])

  // Auto-move to foundation on double-click
  const autoToFoundation = useCallback((from, pileIdx, cardIdx) => {
    update(g => {
      let card, removeCard
      if (from === 'waste') {
        card = g.waste[g.waste.length-1]
        removeCard = () => g.waste.pop()
      } else if (from === 'tableau') {
        const pile = g.tableau[pileIdx]
        if (cardIdx !== pile.length-1) return g  // must be top card
        card = pile[pile.length-1]
        removeCard = () => g.tableau[pileIdx].pop()
      } else return g

      const fi = foundationIdx(card, g.foundations)
      if (fi === -1 || !canToFoundation(card, g.foundations[fi])) return g
      removeCard()
      g.foundations[fi].push(card)
      g.moves++
      g.selected = null
      return g
    })
  }, [update])

  const { stock, waste, foundations, tableau, selected, moves, won } = game

  const isSel = (from, pileIdx, cardIdx) =>
    selected?.from === from && selected?.pileIdx === pileIdx && selected?.cardIdx === cardIdx

  const handleCardClick = (from, pileIdx, cardIdx, card) => {
    if (!card.up) return
    if (selected) {
      if (isSel(from, pileIdx, cardIdx)) { deselect(); return }
      tryMove(from, pileIdx)
    } else {
      select(from, pileIdx, cardIdx)
    }
  }

  return (
    <div style={{ height:'100%', background:'#076324', display:'flex', flexDirection:'column', padding:8, gap:8, overflow:'auto' }}>

      {/* Top row: Stock | Waste | gap | Foundations */}
      <div style={{ display:'flex', gap:8, alignItems:'flex-start' }}>
        {/* Stock */}
        {stock.length > 0
          ? <Card card={{ suit:'S', rank:1, up:false }} onClick={clickStock} />
          : <EmptyPile label="↺" onClick={clickStock} />
        }

        {/* Waste */}
        {waste.length > 0
          ? <Card
              card={waste[waste.length-1]}
              selected={selected?.from === 'waste'}
              onClick={() => handleCardClick('waste', 0, waste.length-1, waste[waste.length-1])}
              onDoubleClick={() => autoToFoundation('waste', 0, waste.length-1)}
            />
          : <EmptyPile label="waste" />
        }

        <div style={{ flex:1 }} />

        {/* Foundations */}
        {foundations.map((f, fi) => (
          f.length > 0
            ? <Card
                key={fi}
                card={f[f.length-1]}
                selected={selected?.from === 'foundation' && selected?.pileIdx === fi}
                onClick={() => {
                  if (selected) tryMove('foundation', fi)
                  else select('foundation', fi, f.length-1)
                }}
              />
            : <EmptyPile
                key={fi}
                label={SUIT_S[SUITS[fi]]}
                onClick={() => selected && tryMove('foundation', fi)}
                style={{ color: isRed(SUITS[fi]) ? '#cc0000' : '#006060' }}
              />
        ))}
      </div>

      {/* Tableau */}
      <div style={{ display:'flex', gap:8, alignItems:'flex-start', flex:1 }}>
        {tableau.map((pile, pi) => (
          <div
            key={pi}
            style={{ position:'relative', width:CARD_W, minHeight:CARD_H }}
          >
            {pile.length === 0
              ? <EmptyPile label="" onClick={() => selected && tryMove('tableau', pi)} />
              : pile.map((card, ci) => (
                  <div
                    key={ci}
                    style={{ position: ci===0 ? 'relative' : 'absolute', top: ci===0 ? 0 : ci*18, left:0 }}
                  >
                    <Card
                      card={card}
                      selected={selected?.from === 'tableau' && selected?.pileIdx === pi && selected?.cardIdx <= ci && ci >= selected?.cardIdx}
                      onClick={() => handleCardClick('tableau', pi, ci, card)}
                      onDoubleClick={() => autoToFoundation('tableau', pi, ci)}
                    />
                  </div>
                ))
            }
            {/* Invisible hit area for empty top of pile */}
            {pile.length > 0 && (
              <div
                onClick={() => selected && tryMove('tableau', pi)}
                style={{ position:'absolute', top:pile.length*18, left:0, width:CARD_W, height:40, zIndex:0 }}
              />
            )}
          </div>
        ))}
      </div>

      {/* Status bar */}
      <div style={{ display:'flex', justifyContent:'space-between', fontFamily:FONT, fontSize:11, color:'#ccc' }}>
        <span>Moves: {moves}</span>
        {selected && <span style={{color:'#ffff88'}}>Card selected — click a target pile</span>}
        <button
          onClick={() => setGame(initGame())}
          style={{ fontFamily:FONT, fontSize:11, background:'#0a5020', color:'#ccc', border:'1px solid #0a3a10', padding:'1px 8px', cursor:'default' }}
        >
          New Game
        </button>
      </div>

      {/* Win overlay */}
      {won && (
        <div style={{
          position:'absolute', inset:0,
          background:'rgba(0,0,0,0.6)',
          display:'flex', flexDirection:'column',
          alignItems:'center', justifyContent:'center', gap:16,
          zIndex:999,
        }}>
          <div style={{ fontSize:48 }}>🎉</div>
          <div style={{ fontFamily:FONT, fontSize:24, color:'#fff', fontWeight:'bold' }}>You Win!</div>
          <div style={{ fontFamily:FONT, fontSize:13, color:'#ccc' }}>{moves} moves</div>
          <button
            onClick={() => setGame(initGame())}
            style={{ fontFamily:FONT, fontSize:13, padding:'6px 24px', cursor:'default', marginTop:8 }}
          >
            Play Again
          </button>
        </div>
      )}
    </div>
  )
}
