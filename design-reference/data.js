/* ============================================================
   SUMA — Sample data (sushi/café neighborhood spot, Pachuca)
   ============================================================ */
window.SUMA_DATA = {
  user: {
    firstName: 'Mariana', lastName: 'Rangel', initial: 'M',
    membership: 'SUMA-0427-1183', tier: 'plata',
    points: 1240,            // current spendable
    lifetime: 3180,          // lifetime for tier calc
    birthday: true,
    referralCode: 'MARIANA100', friendsInvited: 3, referralPoints: 300,
    bday: '1990-06-15',
  },
  tiers: {
    bronce: { min: 0, next: 1500, label: 'bronce' },
    plata: { min: 1500, next: 4000, label: 'plata' },
    oro: { min: 4000, next: null, label: 'oro' },
  },
  // rewards in points (1pt = $1)
  rewards: [
    { id: 'r1', name: 'Rollo California', sub: '8 piezas', cost: 120, cat: 'comida', emoji: '🍣', vig: '30 jun' },
    { id: 'r2', name: 'Té matcha helado', sub: 'Grande', cost: 60, cat: 'bebida', emoji: '🍵', vig: '30 jun' },
    { id: 'r3', name: 'Edamame con sal', sub: 'Porción', cost: 45, cat: 'comida', emoji: '🫛', vig: '30 jun' },
    { id: 'r4', name: 'Gyoza de cerdo', sub: '5 piezas', cost: 90, cat: 'comida', emoji: '🥟', vig: '15 jul' },
    { id: 'r5', name: 'Combo dúo', sub: '2 rollos + 2 tés', cost: 320, cat: 'combo', emoji: '🍱', vig: '15 jul' },
    { id: 'r6', name: 'Mochi de postre', sub: '3 piezas', cost: 70, cat: 'postre', emoji: '🍡', vig: '30 jun' },
  ],
  promos: [
    { id: 'p1', title: '2x1 en rollos clásicos', sub: 'Solo martes', tag: 'Del mes', color: 'accent', emoji: '🍣' },
    { id: 'p2', title: 'Doble puntos en bebidas', sub: 'Toda la semana', tag: 'Vigente', color: 'primary', emoji: '🍵' },
    { id: 'p3', title: 'Postre gratis +$200', sub: 'En tu cuenta', tag: 'Próxima', color: 'tier', emoji: '🍡' },
  ],
  history: [
    { id: 'h1', type: 'earn', place: 'Sushi Naka — Centro', amount: 285, pts: 28, date: 'Hoy, 14:20' },
    { id: 'h2', type: 'redeem', place: 'Té matcha helado', amount: null, pts: -60, date: 'Ayer, 19:05' },
    { id: 'h3', type: 'earn', place: 'Sushi Naka — Centro', amount: 410, pts: 41, date: '8 jun, 21:10' },
    { id: 'h4', type: 'earn', place: 'Sushi Naka — Revolución', amount: 150, pts: 15, date: '5 jun, 13:40' },
    { id: 'h5', type: 'redeem', place: 'Edamame con sal', amount: null, pts: -45, date: '2 jun, 20:30' },
    { id: 'h6', type: 'earn', place: 'Sushi Naka — Centro', amount: 520, pts: 52, date: '29 may, 21:50' },
  ],
  // staff: today's shift transactions
  staff: {
    name: 'Carlos Méndez', initial: 'C', role: 'roleCashier', branch: 'Sushi Naka — Centro',
    shiftStart: '12:00', version: '1.0.4',
  },
  staffTx: [
    { id: 's1', name: 'Mariana Rangel', initial: 'M', type: 'earn', pts: 28, amount: 285, time: '14:20', balanceAfter: 1240, item: null },
    { id: 's2', name: 'José Luna', initial: 'J', type: 'redeem', pts: -60, amount: null, time: '14:02', balanceAfter: 340, item: 'Té matcha helado' },
    { id: 's3', name: 'Andrea Morales', initial: 'A', type: 'earn', pts: 41, amount: 410, time: '13:47', balanceAfter: 905, item: null },
    { id: 's4', name: 'Pablo Sosa', initial: 'P', type: 'earn', pts: 15, amount: 150, time: '13:30', balanceAfter: 220, item: null },
    { id: 's5', name: 'Lucía Tello', initial: 'L', type: 'redeem', pts: -45, amount: null, time: '12:58', balanceAfter: 510, item: 'Edamame con sal' },
    { id: 's6', name: 'Diego Vega', initial: 'D', type: 'earn', pts: 52, amount: 520, time: '12:40', balanceAfter: 1380, item: null },
    { id: 's7', name: 'Renata Cano', initial: 'R', type: 'earn', pts: 33, amount: 330, time: '12:21', balanceAfter: 760, item: null },
  ],
};
