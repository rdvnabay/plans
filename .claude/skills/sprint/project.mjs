// İvme yol haritası (GitHub Projects) için küçük CLI: sprint ve backlog listesi, issue oluşturma, alan güncelleme.
// Alan ve seçenek kimlikleri her çalışmada adlarıyla bulunur; proje yapısı değişince betik güncellenmez.
// Kullanım:
//   node project.mjs sprint ["Sprint N"]
//   node project.mjs backlog
//   node project.mjs create <spec.json>
//   node project.mjs set <issue-no> [status=…] [sprint=…|none] [priority=…] [size=…]
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";

const OWNER = "rdvnabay";
const REPO = "plans";
const PROJECT_NUMBER = 9;
const STATUS_ORDER = ["Devam ediyor", "İncelemede", "Hazır", "Backlog", "Bitti"];
const PRIORITY_ORDER = ["P0", "P1", "P2", "P3"];
const FIELD_BY_KEY = { status: "Status", sprint: "Sprint", priority: "Öncelik", size: "Boyut" };

function gql(query, variables = {}) {
  const res = spawnSync("gh", ["api", "graphql", "--input", "-"], {
    input: JSON.stringify({ query, variables }),
    encoding: "utf8",
    maxBuffer: 20 * 1024 * 1024,
  });
  let body = null;
  try {
    body = JSON.parse(res.stdout || "null");
  } catch {}
  if (res.error) fail(`gh çalıştırılamadı: ${res.error.message}`);
  if (res.status !== 0 || !body || body.errors) {
    const message = JSON.stringify(body?.errors ?? res.stderr ?? res.stdout);
    if (/INSUFFICIENT_SCOPES|read:project|project/.test(message) && /scope/i.test(message)) {
      fail("gh token'ında project yetkisi yok. Kullanıcı şunu çalıştırmalı: gh auth refresh -h github.com -s project");
    }
    fail(`GraphQL hatası: ${message}`);
  }
  return body.data;
}

function fail(message) {
  console.error(message);
  process.exit(1);
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

function loadProject() {
  const data = gql(
    `query($owner: String!, $number: Int!) {
      user(login: $owner) {
        id
        projectV2(number: $number) {
          id title url
          fields(first: 50) { nodes {
            ... on ProjectV2FieldCommon { id name dataType }
            ... on ProjectV2SingleSelectField { options { id name } }
            ... on ProjectV2IterationField { configuration {
              iterations { id title startDate duration }
              completedIterations { id title startDate duration }
            } }
          } }
        }
      }
    }`,
    { owner: OWNER, number: PROJECT_NUMBER }
  );
  const project = data.user.projectV2;
  if (!project) fail(`Proje bulunamadı: ${OWNER}/${PROJECT_NUMBER}`);
  const fields = Object.fromEntries(project.fields.nodes.filter(f => f.name).map(f => [f.name, f]));
  return { userId: data.user.id, id: project.id, url: project.url, fields };
}

function iterations(project) {
  const config = project.fields.Sprint?.configuration ?? { iterations: [], completedIterations: [] };
  return [...config.completedIterations, ...config.iterations];
}

function currentIteration(project) {
  const today = new Date().toISOString().slice(0, 10);
  return iterations(project).find(it => {
    const end = new Date(`${it.startDate}T00:00:00Z`);
    end.setUTCDate(end.getUTCDate() + it.duration);
    return it.startDate <= today && today < end.toISOString().slice(0, 10);
  });
}

function listItems(project) {
  const items = [];
  let after = null;
  do {
    const data = gql(
      `query($id: ID!, $after: String) { node(id: $id) { ... on ProjectV2 {
        items(first: 100, after: $after) {
          pageInfo { hasNextPage endCursor }
          nodes {
            id
            content { ... on Issue { id number title state } ... on PullRequest { id number title state } }
            fieldValues(first: 20) { nodes {
              ... on ProjectV2ItemFieldSingleSelectValue { name field { ... on ProjectV2FieldCommon { name } } }
              ... on ProjectV2ItemFieldIterationValue { title field { ... on ProjectV2FieldCommon { name } } }
            } }
          }
        }
      } } }`,
      { id: project.id, after }
    );
    const page = data.node.items;
    items.push(...page.nodes);
    after = page.pageInfo.hasNextPage ? page.pageInfo.endCursor : null;
  } while (after);

  return items
    .filter(item => item.content?.number)
    .map(item => {
      const values = {};
      for (const value of item.fieldValues.nodes) {
        if (value?.field?.name) values[value.field.name] = value.name ?? value.title;
      }
      return {
        itemId: item.id,
        number: item.content.number,
        title: item.content.title,
        state: item.content.state,
        status: values.Status ?? "-",
        sprint: values.Sprint ?? null,
        priority: values["Öncelik"] ?? "-",
        size: values.Boyut ?? "-",
      };
    });
}

const rank = (list, value) => {
  const index = list.indexOf(value);
  return index < 0 ? list.length : index;
};

function printItems(items) {
  const sorted = [...items].sort(
    (a, b) =>
      rank(STATUS_ORDER, a.status) - rank(STATUS_ORDER, b.status) ||
      rank(PRIORITY_ORDER, a.priority) - rank(PRIORITY_ORDER, b.priority) ||
      a.number - b.number
  );
  for (const item of sorted) {
    console.log(`#${item.number}\t${item.status}\t${item.priority}\t${item.size}\t${item.title}`);
  }
  const counts = Object.entries(
    sorted.reduce((acc, item) => ({ ...acc, [item.status]: (acc[item.status] ?? 0) + 1 }), {})
  )
    .map(([status, count]) => `${status}: ${count}`)
    .join(", ");
  console.log(`\nToplam ${sorted.length} iş (${counts || "boş"})`);
}

function fieldValueInput(project, key, raw) {
  const fieldName = FIELD_BY_KEY[key];
  if (!fieldName) fail(`Bilinmeyen alan: ${key} (status, sprint, priority, size)`);
  const field = project.fields[fieldName];
  if (!field) fail(`Projede alan yok: ${fieldName}`);
  if (key === "sprint" && raw === "none") return { fieldId: field.id, clear: true };
  if (field.dataType === "ITERATION") {
    const iteration = iterations(project).find(it => it.title === raw);
    if (!iteration) fail(`Sprint bulunamadı: ${raw}`);
    return { fieldId: field.id, value: { iterationId: iteration.id } };
  }
  const option = field.options?.find(o => o.name === raw);
  if (!option) fail(`${fieldName} için geçersiz değer: ${raw} (${field.options?.map(o => o.name).join(", ")})`);
  return { fieldId: field.id, value: { singleSelectOptionId: option.id } };
}

function setFields(project, itemId, pairs) {
  for (const [key, raw] of pairs) {
    if (raw === undefined || raw === null || raw === "") continue;
    const input = fieldValueInput(project, key, raw);
    if (input.clear) {
      gql(
        `mutation($input: ClearProjectV2ItemFieldValueInput!) { clearProjectV2ItemFieldValue(input: $input) { projectV2Item { id } } }`,
        { input: { projectId: project.id, itemId, fieldId: input.fieldId } }
      );
    } else {
      gql(
        `mutation($input: UpdateProjectV2ItemFieldValueInput!) { updateProjectV2ItemFieldValue(input: $input) { projectV2Item { id } } }`,
        { input: { projectId: project.id, itemId, fieldId: input.fieldId, value: input.value } }
      );
    }
  }
}

function addToProject(project, contentId) {
  return gql(
    `mutation($projectId: ID!, $contentId: ID!) { addProjectV2ItemById(input: { projectId: $projectId, contentId: $contentId }) { item { id } } }`,
    { projectId: project.id, contentId }
  ).addProjectV2ItemById.item.id;
}

async function create(project, specPath) {
  const specs = JSON.parse(readFileSync(specPath, "utf8"));
  const { repository } = gql(
    `query($owner: String!, $name: String!) { repository(owner: $owner, name: $name) {
      id
      labels(first: 100) { nodes { id name } }
      issues(first: 100, states: OPEN, orderBy: { field: CREATED_AT, direction: DESC }) { nodes { id number title } }
    } }`,
    { owner: OWNER, name: REPO }
  );
  for (const spec of specs) {
    const labelIds = (spec.labels ?? []).map(name => {
      const label = repository.labels.nodes.find(l => l.name === name);
      if (!label) fail(`Label yok: ${name}`);
      return label.id;
    });
    let issue = repository.issues.nodes.find(i => i.title === spec.title);
    if (!issue) {
      await sleep(1000);
      issue = gql(`mutation($input: CreateIssueInput!) { createIssue(input: $input) { issue { id number title } } }`, {
        input: {
          repositoryId: repository.id,
          title: spec.title,
          body: spec.body ?? "",
          labelIds,
          assigneeIds: [project.userId],
        },
      }).createIssue.issue;
    }
    const itemId = addToProject(project, issue.id);
    setFields(project, itemId, [
      ["status", spec.status],
      ["sprint", spec.sprint],
      ["priority", spec.priority],
      ["size", spec.size],
    ]);
    console.log(
      `#${issue.number} [${spec.sprint ?? "Backlog"} · ${spec.priority ?? "-"} · ${spec.size ?? "-"}] ${issue.title}`
    );
  }
}

async function set(project, numberArg, assignments) {
  const number = Number(String(numberArg).replace(/^#/, ""));
  if (!Number.isInteger(number)) fail("Kullanım: set <issue-no> status=… sprint=… priority=… size=…");
  const pairs = assignments.map(arg => {
    const index = arg.indexOf("=");
    if (index < 0) fail(`Geçersiz atama: ${arg}`);
    return [arg.slice(0, index), arg.slice(index + 1)];
  });
  let item = listItems(project).find(i => i.number === number);
  let itemId = item?.itemId;
  if (!itemId) {
    const { repository } = gql(
      `query($owner: String!, $name: String!, $number: Int!) { repository(owner: $owner, name: $name) { issue(number: $number) { id } } }`,
      { owner: OWNER, name: REPO, number }
    );
    if (!repository.issue) fail(`Issue bulunamadı: #${number}`);
    itemId = addToProject(project, repository.issue.id);
  }
  setFields(project, itemId, pairs);
  console.log(`#${number} güncellendi: ${pairs.map(([k, v]) => `${k}=${v}`).join(", ")}`);
}

const [command, ...args] = process.argv.slice(2);
const project = loadProject();

switch (command) {
  case "sprint": {
    const target = args[0] ? iterations(project).find(it => it.title === args[0]) : currentIteration(project);
    if (!target) fail(args[0] ? `Sprint bulunamadı: ${args[0]}` : "Bugünü kapsayan sprint yok.");
    const end = new Date(`${target.startDate}T00:00:00Z`);
    end.setUTCDate(end.getUTCDate() + target.duration - 1);
    console.log(`${target.title} (${target.startDate} – ${end.toISOString().slice(0, 10)}) · ${project.url}\n`);
    printItems(listItems(project).filter(item => item.sprint === target.title));
    break;
  }
  case "backlog":
    printItems(listItems(project).filter(item => !item.sprint && item.state === "OPEN"));
    break;
  case "create":
    if (!args[0]) fail("Kullanım: create <spec.json>");
    await create(project, args[0]);
    break;
  case "set":
    await set(project, args[0], args.slice(1));
    break;
  default:
    fail('Komutlar: sprint ["Sprint N"] · backlog · create <spec.json> · set <issue-no> key=value…');
}
