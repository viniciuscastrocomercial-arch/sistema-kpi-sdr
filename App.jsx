import React, { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import "./style.css";

const KPI_FIELDS = [
  { key: "ligacoesFeitasDia", label: "Qtd ligações feitas no dia", short: "Ligações feitas" },
  { key: "caixaPostalDia", label: "Qtd caixa postal no dia", short: "Caixa postal" },
  { key: "ligacoesAtendidas", label: "Qtd ligações atendidas", short: "Ligações atendidas" },
  { key: "leadsRecebidos", label: "Qtd leads recebidos", short: "Leads recebidos" },
  { key: "agendasLigacaoFria", label: "Qtd agendas de ligação fria", short: "Agendas ligação fria" },
  { key: "agendasApresentadasDia", label: "Qtd agendas apresentadas no dia", short: "Agendas apresentadas" },
  { key: "agendasNaoApresentadasDia", label: "Qtd agendas não apresentadas no dia", short: "Agendas não apresentadas" },
  { key: "contratosDia", label: "Qtd contratos no dia", short: "Contratos" },
];

const GOAL_FIELDS = [
  { key: "ligacoesFeitasDia", label: "Meta de ligações feitas no dia", short: "Ligações feitas" },
  { key: "agendasLigacaoFria", label: "Meta de agendas feitas no dia", short: "Agendas feitas" },
  { key: "agendasApresentadasDia", label: "Meta de agendas apresentadas no dia", short: "Agendas apresentadas" },
];

const DEFAULT_GOALS = {
  ligacoesFeitasDia: 120,
  agendasLigacaoFria: 6,
  agendasApresentadasDia: 5,
};

const initialUsers = [
  { id: 1, name: "Jean", email: "jean@sdr.com", password: "123456", role: "SDR", active: true },
  { id: 2, name: "Vinicius", email: "gestor@sdr.com", password: "admin123", role: "MASTER", active: true },
];

const initialRecords = [
  {
    id: 1,
    sdr: "Jean",
    date: "2026-04-30",
    ligacoesFeitasDia: 91,
    caixaPostalDia: 23,
    ligacoesAtendidas: 68,
    leadsRecebidos: 0,
    agendasLigacaoFria: 3,
    agendasApresentadasDia: 2,
    agendasNaoApresentadasDia: 2,
    contratosDia: 0,
  },
  {
    id: 2,
    sdr: "Jean",
    date: "2026-05-01",
    ligacoesFeitasDia: 104,
    caixaPostalDia: 31,
    ligacoesAtendidas: 73,
    leadsRecebidos: 4,
    agendasLigacaoFria: 5,
    agendasApresentadasDia: 4,
    agendasNaoApresentadasDia: 1,
    contratosDia: 1,
  },
];

function today() {
  return new Date().toISOString().slice(0, 10);
}

function toNumber(value) {
  const number = Number(value || 0);
  return Number.isFinite(number) && number >= 0 ? number : 0;
}

function percentage(value, total) {
  return total > 0 ? `${((value / total) * 100).toFixed(1)}%` : "0%";
}

function percentageNumber(value, total) {
  if (!total || total <= 0) return 0;
  return Math.min(100, Math.max(0, (value / total) * 100));
}

function formatDateBR(date) {
  return date ? date.split("-").reverse().join("/") : "";
}

function emptyKpis() {
  return KPI_FIELDS.reduce((acc, field) => {
    acc[field.key] = "";
    return acc;
  }, {});
}

function filterByPeriod(records, period, date) {
  if (!date) return records;
  if (period === "dia") return records.filter((record) => record.date === date);
  if (period === "mes") return records.filter((record) => record.date.slice(0, 7) === date.slice(0, 7));
  if (period === "ano") return records.filter((record) => record.date.slice(0, 4) === date.slice(0, 4));
  return records;
}

function sumRecords(records) {
  const totals = KPI_FIELDS.reduce((acc, field) => {
    acc[field.key] = 0;
    return acc;
  }, {});
  records.forEach((record) => {
    KPI_FIELDS.forEach((field) => {
      totals[field.key] += toNumber(record[field.key]);
    });
  });
  return totals;
}

function makeDailyChart(records) {
  return records.map((record) => ({
    dia: formatDateBR(record.date).slice(0, 5),
    ligacoes: toNumber(record.ligacoesFeitasDia),
    atendidas: toNumber(record.ligacoesAtendidas),
    agendas: toNumber(record.agendasApresentadasDia),
    contratos: toNumber(record.contratosDia),
  }));
}

function makeGoalChart(totals, goals) {
  return GOAL_FIELDS.map((field) => ({
    name: field.short,
    realizado: toNumber(totals[field.key]),
    meta: toNumber(goals[field.key]),
  }));
}

function makeFullKpiChart(totals) {
  return KPI_FIELDS.map((field) => ({
    name: field.short,
    valor: toNumber(totals[field.key]),
  }));
}

function buildReportText({ period, date, owner, totals, records, goals }) {
  const metricLines = KPI_FIELDS.map((field) => `${field.label}: ${totals[field.key]}`);
  const goalLines = GOAL_FIELDS.map((field) => `${field.short}: ${totals[field.key]}/${goals[field.key]} (${percentage(totals[field.key], goals[field.key])})`);
  const recordLines = records.map((record, index) =>
    `${index + 1}. ${formatDateBR(record.date)} | ${record.sdr} | Ligações: ${record.ligacoesFeitasDia} | Atendidas: ${record.ligacoesAtendidas} | Agendas apresentadas: ${record.agendasApresentadasDia} | Contratos: ${record.contratosDia}`
  );

  return [
    "RELATÓRIO EXECUTIVO KPI SDR",
    `Período: ${period.toUpperCase()}`,
    `Data base: ${formatDateBR(date)}`,
    `Responsável: ${owner}`,
    "",
    "RESUMO OPERACIONAL",
    ...metricLines,
    "",
    "PERFORMANCE",
    `Taxa de atendimento: ${percentage(totals.ligacoesAtendidas, totals.ligacoesFeitasDia)}`,
    `Conversão em agenda apresentada: ${percentage(totals.agendasApresentadasDia, totals.ligacoesAtendidas)}`,
    `Conversão em contrato: ${percentage(totals.contratosDia, totals.agendasApresentadasDia)}`,
    "",
    "REALIZADO VS META",
    ...goalLines,
    "",
    "LANÇAMENTOS",
    ...recordLines,
  ].join("\n");
}

function Card({ children, className = "" }) {
  return <section className={`card ${className}`}>{children}</section>;
}

function Button({ children, onClick, type = "button", disabled = false, variant = "primary" }) {
  return (
    <button type={type} disabled={disabled} onClick={onClick} className={`btn ${variant}`}>
      {children}
    </button>
  );
}

function Input(props) {
  return <input {...props} className="input" />;
}

function Select(props) {
  return <select {...props} className="input" />;
}

function GoalBar({ label, value, goal }) {
  const width = `${percentageNumber(value, goal)}%`;
  return (
    <div className="goal">
      <div className="goal-label">
        <span>{label}</span>
        <strong>{value}/{goal} • {percentage(value, goal)}</strong>
      </div>
      <div className="progress">
        <div className="progress-fill" style={{ width }} />
      </div>
    </div>
  );
}

export default function App() {
  const [users, setUsers] = useState(initialUsers);
  const [records, setRecords] = useState(initialRecords);
  const [me, setMe] = useState(null);
  const [login, setLogin] = useState({ email: "gestor@sdr.com", password: "admin123" });
  const [tab, setTab] = useState("dashboard");
  const [period, setPeriod] = useState("mes");
  const [date, setDate] = useState("2026-05-01");
  const [sdr, setSdr] = useState("todos");
  const [form, setForm] = useState({ date: today(), ...emptyKpis() });
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "", role: "SDR" });
  const [goals, setGoals] = useState(DEFAULT_GOALS);
  const [showReportText, setShowReportText] = useState(false);

  const isMaster = me?.role === "MASTER";
  const sdrs = users.filter((user) => user.role === "SDR" && user.active);

  const visibleRecords = useMemo(() => {
    const owner = isMaster ? sdr : me?.name;
    return filterByPeriod(records, period, date).filter((record) => owner === "todos" || record.sdr === owner);
  }, [records, period, date, sdr, me, isMaster]);

  const totals = useMemo(() => sumRecords(visibleRecords), [visibleRecords]);
  const dailyChart = useMemo(() => makeDailyChart(visibleRecords), [visibleRecords]);
  const goalChart = useMemo(() => makeGoalChart(totals, goals), [totals, goals]);
  const reportOwner = isMaster ? (sdr === "todos" ? "Todos" : sdr) : me?.name || "SDR";
  const report = buildReportText({ period, date, owner: reportOwner, totals, records: visibleRecords, goals });

  const dailyRecords = useMemo(() => {
    const owner = isMaster ? sdr : me?.name;
    return filterByPeriod(records, "dia", date).filter((record) => owner === "todos" || record.sdr === owner);
  }, [records, date, sdr, me, isMaster]);

  const monthlyRecords = useMemo(() => {
    const owner = isMaster ? sdr : me?.name;
    return filterByPeriod(records, "mes", date).filter((record) => owner === "todos" || record.sdr === owner);
  }, [records, date, sdr, me, isMaster]);

  const dailyTotals = useMemo(() => sumRecords(dailyRecords), [dailyRecords]);
  const monthlyTotals = useMemo(() => sumRecords(monthlyRecords), [monthlyRecords]);
  const dailyKpiChart = useMemo(() => makeFullKpiChart(dailyTotals), [dailyTotals]);
  const monthlyKpiChart = useMemo(() => makeFullKpiChart(monthlyTotals), [monthlyTotals]);

  function enterAs(email, password) {
    const user = users.find((item) => item.email === email && item.password === password && item.active);
    if (!user) return;
    setLogin({ email, password });
    setMe(user);
    setSdr(user.role === "MASTER" ? "todos" : user.name);
    setTab("dashboard");
  }

  function doLogin(event) {
    event.preventDefault();
    const email = login.email.trim().toLowerCase();
    const user = users.find((item) => item.email === email && item.password === login.password && item.active);
    if (!user) return alert("Usuário ou senha inválidos.");
    setMe(user);
    setSdr(user.role === "MASTER" ? "todos" : user.name);
    setTab("dashboard");
  }

  function saveRecord(event) {
    event.preventDefault();
    const owner = isMaster && sdr !== "todos" ? sdr : isMaster ? sdrs[0]?.name : me.name;
    if (!owner) return alert("Cadastre um SDR primeiro.");

    const item = { id: Date.now(), sdr: owner, date: form.date || today() };
    KPI_FIELDS.forEach((field) => {
      item[field.key] = toNumber(form[field.key]);
    });

    setRecords([item, ...records]);
    setDate(item.date);
    setForm({ date: today(), ...emptyKpis() });
  }

  function saveUser(event) {
    event.preventDefault();
    const email = newUser.email.trim().toLowerCase();
    if (!newUser.name || !email || !newUser.password) return alert("Preencha todos os dados do usuário.");
    if (users.some((user) => user.email === email)) return alert("E-mail já cadastrado.");
    setUsers([...users, { ...newUser, id: Date.now(), email, active: true }]);
    setNewUser({ name: "", email: "", password: "", role: "SDR" });
  }

  function saveGoals(event) {
    event.preventDefault();
    alert("Metas do mês salvas com sucesso.");
  }

  function downloadReport() {
    const blob = new Blob([report], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `relatorio-kpi-sdr-${period}-${date}.txt`;
    anchor.click();
    URL.revokeObjectURL(url);
  }

  if (!me) {
    return (
      <main className="login-page">
        <Card className="login-card">
          <div className="login-left">
            <p className="eyebrow">Pré-venda SDR</p>
            <h1>Sistema KPI SDR</h1>
            <p>Controle de produtividade, metas, relatórios e performance comercial do time de pré-venda.</p>
          </div>
          <div className="login-right">
            <h2>Entrar no sistema</h2>
            <p>Escolha um perfil para testar ou use login e senha.</p>
            <form onSubmit={doLogin} className="form-stack">
              <Input placeholder="E-mail" value={login.email} onChange={(event) => setLogin({ ...login, email: event.target.value })} />
              <Input placeholder="Senha" type="password" value={login.password} onChange={(event) => setLogin({ ...login, password: event.target.value })} />
              <Button type="submit">Entrar</Button>
            </form>
            <div className="login-actions">
              <Button variant="ghost" onClick={() => enterAs("gestor@sdr.com", "admin123")}>Ver tela Master</Button>
              <Button variant="ghost" onClick={() => enterAs("jean@sdr.com", "123456")}>Ver tela SDR</Button>
            </div>
          </div>
        </Card>
      </main>
    );
  }

  return (
    <main className="app-page">
      <div className="container">
        <header className="header">
          <h1>Dashboard KPI SDR</h1>
          <p>{me.name} • {isMaster ? "Master" : "SDR"}</p>
          <nav>
            <Button variant="ghost" onClick={() => setTab("dashboard")}>Dashboard</Button>
            <Button variant="ghost" onClick={() => setTab("lancar")}>Lançar KPI</Button>
            {isMaster && <Button variant="ghost" onClick={() => setTab("metas")}>Metas</Button>}
            {isMaster && <Button variant="ghost" onClick={() => setTab("usuarios")}>Usuários</Button>}
            {isMaster && <Button variant="ghost" onClick={() => setTab("relatorio")}>Relatório</Button>}
            <Button variant="ghost" onClick={() => setMe(null)}>Sair</Button>
          </nav>
        </header>

        <Card>
          <div className="filters">
            <Select value={period} onChange={(event) => setPeriod(event.target.value)}>
              <option value="dia">Diário</option>
              <option value="mes">Mensal</option>
              <option value="ano">Anual</option>
            </Select>
            <Input type="date" value={date} onChange={(event) => setDate(event.target.value)} />
            <Select value={isMaster ? sdr : me.name} disabled={!isMaster} onChange={(event) => setSdr(event.target.value)}>
              <option value="todos">Todos SDRs</option>
              {sdrs.map((user) => <option key={user.id} value={user.name}>{user.name}</option>)}
            </Select>
            {isMaster ? <Button onClick={() => setTab("relatorio")}>Ver relatório</Button> : <Button disabled>Relatório só master</Button>}
          </div>
        </Card>

        {tab === "dashboard" && (
          <>
            <section className="stats">
              <Card><p>Ligações feitas</p><strong>{totals.ligacoesFeitasDia}</strong></Card>
              <Card><p>Atendimento</p><strong>{percentage(totals.ligacoesAtendidas, totals.ligacoesFeitasDia)}</strong></Card>
              <Card><p>Agendas apresentadas</p><strong>{totals.agendasApresentadasDia}</strong></Card>
              <Card><p>Contratos</p><strong>{totals.contratosDia}</strong></Card>
            </section>
            <Card>
              <h2>Gráfico de desempenho</h2>
              <div className="chart">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={dailyChart}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="dia" />
                    <YAxis allowDecimals={false} />
                    <Tooltip />
                    <Bar dataKey="ligacoes" name="Ligações" />
                    <Bar dataKey="atendidas" name="Atendidas" />
                    <Bar dataKey="agendas" name="Agendas" />
                    <Bar dataKey="contratos" name="Contratos" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </>
        )}

        {tab === "lancar" && (
          <Card>
            <h2>Lançamento diário</h2>
            <form onSubmit={saveRecord} className="kpi-form">
              <Input type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} />
              {KPI_FIELDS.map((field) => (
                <Input key={field.key} type="number" min="0" placeholder={field.label} value={form[field.key]} onChange={(event) => setForm({ ...form, [field.key]: event.target.value })} />
              ))}
              <Button type="submit">Salvar KPI</Button>
            </form>
          </Card>
        )}

        {tab === "metas" && isMaster && (
          <Card>
            <h2>Metas do mês</h2>
            <p>Defina as metas principais: ligações feitas, agendas feitas e agendas apresentadas.</p>
            <form onSubmit={saveGoals} className="goal-form">
              {GOAL_FIELDS.map((field) => (
                <Input key={field.key} type="number" min="0" placeholder={field.label} value={goals[field.key]} onChange={(event) => setGoals({ ...goals, [field.key]: toNumber(event.target.value) })} />
              ))}
              <Button type="submit">Salvar metas</Button>
            </form>
          </Card>
        )}

        {tab === "usuarios" && isMaster && (
          <Card>
            <h2>Usuários</h2>
            <form onSubmit={saveUser} className="user-form">
              <Input placeholder="Nome" value={newUser.name} onChange={(event) => setNewUser({ ...newUser, name: event.target.value })} />
              <Input placeholder="E-mail" value={newUser.email} onChange={(event) => setNewUser({ ...newUser, email: event.target.value })} />
              <Input placeholder="Senha" value={newUser.password} onChange={(event) => setNewUser({ ...newUser, password: event.target.value })} />
              <Select value={newUser.role} onChange={(event) => setNewUser({ ...newUser, role: event.target.value })}>
                <option value="SDR">SDR comum</option>
                <option value="MASTER">Master/Gestor</option>
              </Select>
              <Button type="submit">Criar</Button>
            </form>
            <table>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.role}</td>
                    <td>{user.active ? "Ativo" : "Inativo"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {tab === "relatorio" && isMaster && (
          <>
            <section className="stats">
              <Card><p>Ligações feitas</p><strong>{totals.ligacoesFeitasDia}</strong></Card>
              <Card><p>Taxa atendimento</p><strong>{percentage(totals.ligacoesAtendidas, totals.ligacoesFeitasDia)}</strong></Card>
              <Card><p>Conversão agenda</p><strong>{percentage(totals.agendasApresentadasDia, totals.ligacoesAtendidas)}</strong></Card>
              <Card><p>Conversão contrato</p><strong>{percentage(totals.contratosDia, totals.agendasApresentadasDia)}</strong></Card>
            </section>

            <Card>
              <div className="report-head">
                <div>
                  <p className="eyebrow dark">Relatório executivo</p>
                  <h2>Performance KPI SDR</h2>
                  <p>Período: {period.toUpperCase()} • Data base: {formatDateBR(date)} • Responsável: {reportOwner}</p>
                </div>
                <div className="actions">
                  <Button onClick={() => setShowReportText(!showReportText)}>{showReportText ? "Ocultar texto" : "Ver texto"}</Button>
                  <Button onClick={downloadReport}>Baixar</Button>
                </div>
              </div>

              <div className="info-grid">
                <Card><p>Caixa Postal</p><strong>{totals.caixaPostalDia}</strong></Card>
                <Card><p>Leads recebidos</p><strong>{totals.leadsRecebidos}</strong></Card>
                <Card><p>Agendas não apresentadas</p><strong>{totals.agendasNaoApresentadasDia}</strong></Card>
                <Card><p>Contratos</p><strong>{totals.contratosDia}</strong></Card>
              </div>

              <div className="two-cols">
                <Card>
                  <h3>Resultado diário - todos os KPIs</h3>
                  <p>Consolidado do dia {formatDateBR(date)}</p>
                  <div className="chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={dailyKpiChart}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="valor" name="Qtd" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card>
                  <h3>Resultado mensal - todos os KPIs</h3>
                  <p>Consolidado do mês de {date.slice(5, 7)}/{date.slice(0, 4)}</p>
                  <div className="chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyKpiChart}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="valor" name="Qtd" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>
              </div>

              <div className="two-cols">
                <Card>
                  <h3>Realizado vs Meta</h3>
                  <div className="chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={goalChart}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="name" />
                        <YAxis allowDecimals={false} />
                        <Tooltip />
                        <Bar dataKey="realizado" name="Realizado" />
                        <Bar dataKey="meta" name="Meta" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </Card>

                <Card>
                  <h3>Atingimento de Metas</h3>
                  <div className="goals">
                    {GOAL_FIELDS.map((field) => (
                      <GoalBar key={field.key} label={field.short} value={totals[field.key]} goal={goals[field.key]} />
                    ))}
                  </div>
                </Card>
              </div>

              <div className="two-cols">
                <Card>
                  <h3>Resumo diário dos campos Qtd</h3>
                  {KPI_FIELDS.map((field) => (
                    <div key={field.key} className="summary-line"><span>{field.short}</span><strong>{dailyTotals[field.key]}</strong></div>
                  ))}
                </Card>

                <Card>
                  <h3>Resumo mensal dos campos Qtd</h3>
                  {KPI_FIELDS.map((field) => (
                    <div key={field.key} className="summary-line"><span>{field.short}</span><strong>{monthlyTotals[field.key]}</strong></div>
                  ))}
                </Card>
              </div>

              <Card>
                <h3>Resumo Gerencial</h3>
                <p>
                  No período analisado, foram realizadas <strong>{totals.ligacoesFeitasDia}</strong> tentativas de contato,
                  com taxa de atendimento de <strong>{percentage(totals.ligacoesAtendidas, totals.ligacoesFeitasDia)}</strong>.
                  A conversão em agenda apresentada ficou em <strong>{percentage(totals.agendasApresentadasDia, totals.ligacoesAtendidas)}</strong>,
                  enquanto a conversão em contratos alcançou <strong>{percentage(totals.contratosDia, totals.agendasApresentadasDia)}</strong>.
                </p>
              </Card>

              {showReportText && (
                <Card>
                  <h3>Texto do relatório</h3>
                  <p>Selecione o conteúdo abaixo e copie manualmente com Ctrl+C.</p>
                  <textarea readOnly value={report} onFocus={(event) => event.target.select()} onClick={(event) => event.target.select()} />
                </Card>
              )}
            </Card>
          </>
        )}

        <Card>
          <h2>Histórico</h2>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Data</th>
                  <th>SDR</th>
                  <th>Ligações feitas</th>
                  <th>Caixa postal</th>
                  <th>Atendidas</th>
                  <th>Leads</th>
                  <th>Ligação fria</th>
                  <th>Apresentadas</th>
                  <th>Não apresentadas</th>
                  <th>Contratos</th>
                  {isMaster && <th>Ação</th>}
                </tr>
              </thead>
              <tbody>
                {visibleRecords.map((record) => (
                  <tr key={record.id}>
                    <td>{formatDateBR(record.date)}</td>
                    <td>{record.sdr}</td>
                    <td>{record.ligacoesFeitasDia}</td>
                    <td>{record.caixaPostalDia}</td>
                    <td>{record.ligacoesAtendidas}</td>
                    <td>{record.leadsRecebidos}</td>
                    <td>{record.agendasLigacaoFria}</td>
                    <td>{record.agendasApresentadasDia}</td>
                    <td>{record.agendasNaoApresentadasDia}</td>
                    <td>{record.contratosDia}</td>
                    {isMaster && <td><Button variant="danger" onClick={() => setRecords(records.filter((item) => item.id !== record.id))}>Excluir</Button></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </main>
  );
}
