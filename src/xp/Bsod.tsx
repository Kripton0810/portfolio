export function Bsod({ onExit }: { onExit: () => void }) {
  return (
    <div className="xp-bsod" role="alertdialog" aria-label="Prank blue screen">
      <p>A problem has been detected and this portfolio has been shut down to protect your nostalgia.</p>
      <p>IRQL_NOT_LESS_OR_EQUAL</p>
      <p>If this is the first time you've seen this stop error screen, press the exit button. If this screen appears again, open Games and play a round of Minesweeper.</p>
      <p>Technical information:</p>
      <p>*** STOP: 0x000000D1 (0xSUBH, 0xANKAR, 0xXP, 0xDESK)</p>
      <button type="button" className="xp-btn" onClick={onExit}>
        Exit this prank
      </button>
    </div>
  )
}
