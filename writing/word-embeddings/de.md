---
layout: article
kind: article
lang: de
published: false
translation_key: word-embeddings
title: RAG mit Worteinbettungen verstehen
permalink: /de/texte/rag-mit-worteinbettungen-verstehen/
---

> Bevor du weiterliest, empfehle ich dir, einen Blick auf die [Grundbegriffe](#key-terms) zu werfen und zwei bis drei Minuten lang Googles [Semantris](https://research.google.com/semantris/) zu spielen. So bekommst du ein Gefühl dafür, wie Wörter ihrer Bedeutung nach zusammenhängen.

<details>
  <summary>In diesem Artikel</summary>
  <ol>
    <li><a href="#key-terms">Grundbegriffe</a></li>
    <li><a href="#words-in-a-coordinate-system">Wörter im Koordinatensystem</a></li>
    <li><a href="#understanding-feature-space">Den Merkmalsraum verstehen</a></li>
    <li><a href="#embedding-models-translating-words-to-numbers">Wie Einbettungsmodelle Wörter in Zahlen übersetzen</a></li>
    <li><a href="#rag-architecture-with-word-embeddings">RAG-Architektur mit Worteinbettungen</a></li>
    <li><a href="#code-snippets">Codebeispiele</a>
      <ol>
        <li><a href="#vector-database-pgvector-snippets">Eine Vektordatenbank mit pgvector einrichten</a></li>
        <li><a href="#create-embeddings">Einbettungen erzeugen</a></li>
        <li><a href="#save-embeddings">Einbettungen speichern</a></li>
        <li><a href="#retrieve-similar-documents">Ähnliche Dokumente finden</a></li>
      </ol>
    </li>
    <li><a href="#limitations">Grenzen</a></li>
    <li><a href="#references">Quellen</a></li>
  </ol>
</details>

## Grundbegriffe
{: #key-terms}

- **Semantisch** bedeutet „die Bedeutung betreffend“.<br>
   <small>Das englische Wort „semantic“ ist seit Mitte des 17. Jahrhunderts belegt. Es geht über das französische „sémantique“ auf das griechische „sēmantikós“ (bedeutsam) zurück, abgeleitet von „sēmaínein“ (bezeichnen) und letztlich von „sēma“ (Zeichen).</small>

- **Semantik** ist die Lehre von der sprachlichen Bedeutung. Sie untersucht, was Bedeutung ist, wie Wörter zu ihrer Bedeutung kommen und wie sich die Bedeutung eines komplexen Ausdrucks aus seinen Teilen ergibt.

- **Kosinusähnlichkeit** misst, wie ähnlich sich zwei **Vektoren** sind, unabhängig von ihrer Länge. Dazu berechnet man den Kosinus des Winkels zwischen ihnen. Die Werte reichen von −1 (entgegengesetzte Richtung) bis 1 (gleiche Richtung).

- Eine **Worteinbettung** (englisch *word embedding*) stellt ein Wort als Vektor in einem mehrdimensionalen Merkmalsraum dar. Jede Dimension steht für ein abstraktes Merkmal. Auf diese Weise lässt sich mit Wörtern rechnen.

- Der **Merkmalsraum** ist der mathematische Raum, in dem die Einbettungen liegen. Wären Wörter Städte, wäre der Merkmalsraum die Landkarte. Für jedes Merkmal gibt es eine Koordinate, die zur Position des Wortes auf der Karte beiträgt. Wörter mit ähnlicher Bedeutung liegen nahe beieinander.

- Eine **Vektordatenbank** ist darauf spezialisiert, Einbettungen als Vektoren zu speichern und zu durchsuchen. Neben der Suche nach exakten Übereinstimmungen, wie du sie aus herkömmlichen Datenbanken kennst, erlaubt sie die Suche nach Ähnlichkeit. So findest du etwa Wörter, deren Bedeutungen einander nahekommen.

## Wörter im Koordinatensystem
{: #words-in-a-coordinate-system}

Worteinbettungen stellen **Wörter als Zahlenvektoren** in einem mehrdimensionalen Merkmalsraum dar. Stell dir vor, du gibst jedem Wort Koordinaten. Jede Dimension steht dabei für ein abstraktes Merkmal.

In einem [dreidimensionalen Merkmalsraum](#understanding-feature-space) könnten drei Wörter etwa folgende Koordinaten haben.

- „Katze“ `[0.2, 0.8, 0.5]`
- „Hund“ `[0.3, 0.9, 0.4]`
- „Auto“ `[0.9, 0.1, 0.2]`

„Katze“ und „Hund“ haben ähnliche Koordinaten. Beide sind Haustiere. „Auto“ liegt dagegen weit entfernt. In der Praxis verwendet etwa das Modell text-embedding-3-small von OpenAI standardmäßig 1.536 Dimensionen. So kann es wesentlich feinere Zusammenhänge abbilden.

## Den Merkmalsraum verstehen
{: #understanding-feature-space}

Was genau ist ein Merkmalsraum? Jede seiner Dimensionen steht für ein abstraktes Merkmal.

Mehr als drei oder vier Dimensionen können wir uns nur schwer vorstellen. Fangen wir deshalb mit einer einzigen an und nehmen Schritt für Schritt weitere hinzu.

**Eine Dimension für die Temperatur**

Mit einer einzigen Dimension können wir nur einen Aspekt erfassen. Die Wörter reihen sich auf einer Achse aneinander.

<figure>
  <a href="{{ '/writing/word-embeddings/1d-feature-space.png' | relative_url }}"><img src="{{ '/writing/word-embeddings/1d-feature-space.png' | relative_url }}" width="493" height="149" loading="lazy" alt="Auf der Achse von kalt bis heiß liegt Eis bei −1, Schnee bei −0,5, Wasser bei 0, Tee bei 0,5 und Feuer bei 1."></a>
</figure>

**Zwei Dimensionen für Temperatur und Größe**

Jetzt können wir zwei Merkmale darstellen. Ein Eisberg und ein Eiswürfel sind beide kalt, unterscheiden sich aber deutlich in ihrer Größe.

<figure>
  <a href="{{ '/writing/word-embeddings/2d-feature-space.png' | relative_url }}"><img src="{{ '/writing/word-embeddings/2d-feature-space.png' | relative_url }}" width="480" height="386" loading="lazy" alt="Ein Gletscher, Schnee und ein Eiswürfel liegen auf der kalten Seite des Diagramms. Je nach Größe liegen sie unterschiedlich hoch."></a>
</figure>

**Drei Dimensionen für Temperatur, Größe und Herkunft**

Mit jeder Dimension können wir mehr Unterschiede abbilden. Die dritte Achse zeigt hier, ob etwas natürlichen Ursprungs ist oder von Menschen hergestellt wurde.

<figure>
  <a href="{{ '/writing/word-embeddings/3d-feature-space.png' | relative_url }}"><img src="{{ '/writing/word-embeddings/3d-feature-space.png' | relative_url }}" width="719" height="569" loading="lazy" alt="Eine dritte Achse reicht von künstlich hergestellt bis natürlich und hilft, Tee, Wasser, Schnee, Feuer und einen Gletscher voneinander zu unterscheiden."></a>
</figure>

**Der dreidimensionale Merkmalsraum im Code**

```javascript
// Features: [temperature, size, natural/man-made]
// Scale: -1 (cold/small/artificial) to 1 (hot/large/natural)

const embeddings = {
  coffee: [0.9, -0.8, -0.7], // [hot, small, man-made]
  tea: [0.8, -0.8, 0.3], // [hot, small, somewhat natural]
  juice: [-0.7, -0.5, 0.8], // [cold, small-med, natural]
  milk: [-0.3, -0.3, 0.9], // [cool, medium, natural]
  beer: [-0.6, -0.2, -0.3], // [cold, medium, processed]
  cola: [-0.8, -0.5, -0.9], // [cold, small-med, man-made]
  soup: [0.9, 0.7, -0.2], // [hot, large, somewhat processed]
  smoothie: [-0.5, 0.3, 0.4], // [cold, large, somewhat natural]
  espresso: [0.95, -0.95, -0.8], // [very hot, tiny, man-made]
};
```

## Wie Einbettungsmodelle Wörter in Zahlen übersetzen
{: #embedding-models-translating-words-to-numbers}

Ein Einbettungsmodell übersetzt Wörter in Zahlen. Wer einen Text übersetzt, legt ihn immer ein wenig anders aus. Ähnlich ist es bei Einbettungsmodellen. Verschiedene Modelle stellen denselben Text durch unterschiedliche Zahlenfolgen dar.

```
"What is the weather today?"
    ↓
[Embedding Model]
    ↓
[0.23, -0.67, 0.91, ..., 0.45] (Size of model's feature space)
```

**Worauf solltest du bei der Wahl eines Einbettungsmodells achten?**

- **Kontextfenster** – Wie viel Text kann das Modell auf einmal verarbeiten?

- **Abschnittsgröße** (englisch *chunk size*) – Wie viel Text fasst du in einer einzelnen Einbettung zusammen? Aus jedem dieser Abschnitte entsteht ein Vektor.

**Gängige Einbettungsmodelle**

<div class="table-scroll" tabindex="0" role="region" aria-label="Einbettungsmodelle im Vergleich" markdown="block">

| Modell                 | Anbieter    | Dimensionen | Kontextfenster              |
| ---------------------- | ----------- | ---------- | --------------------------- |
| text-embedding-3-small | OpenAI      | 1.536      | 8.191 Tokens (ca. 6.000 Wörter) |
| text-embedding-3-large | OpenAI      | 3.072      | 8.191 Tokens (ca. 6.000 Wörter) |
| all-MiniLM-L6-v2       | Open Source | 384        | 256 Tokens (ca. 200 Wörter)     |
| all-mpnet-base-v2      | Open Source | 768        | 384 Tokens (ca. 300 Wörter)     |
| e5-large-v2            | Open Source | 1.024      | 512 Tokens (ca. 400 Wörter)     |
| instructor-xl          | Open Source | 768        | 512 Tokens (ca. 400 Wörter)     |
| voyage-2               | Voyage AI   | 1.024      | 4.096 Tokens (ca. 3.000 Wörter) |
| embed-english-v3.0     | Cohere      | 1.024      | 512 Tokens (ca. 400 Wörter)     |

</div>

## RAG-Architektur mit Worteinbettungen
{: #rag-architecture-with-word-embeddings}

<figure>
  <a href="{{ '/writing/word-embeddings/rag-architecture.png' | relative_url }}"><img src="{{ '/writing/word-embeddings/rag-architecture.png' | relative_url }}" width="2440" height="743" loading="lazy" alt="Ein Modell wandelt Dokumente in Vektoren um, die in einer Datenbank gespeichert werden. Bei der Suche erzeugt es auch für die Anfrage einen Vektor. Mithilfe dieses Vektors findet die Suche ähnliche Dokumente, die ein Sprachmodell für seine Antwort heranzieht."></a>
</figure>

## Codebeispiele
{: #code-snippets}

### Eine Vektordatenbank mit pgvector einrichten
{: #vector-database-pgvector-snippets}

Richte deine PostgreSQL-Datenbank für pgvector ein. Der folgende Code aktiviert die Erweiterung und legt eine Tabelle für deine Dokumente und die zugehörigen Einbettungen an.

```sql
-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Create documents table
CREATE TABLE IF NOT EXISTS documents (
  id SERIAL PRIMARY KEY,
  content TEXT NOT NULL,
  embedding vector(1536),  -- text-embedding-3-small dimensions
  created_at TIMESTAMP DEFAULT NOW()
);

-- Create index for fast similarity search
CREATE INDEX IF NOT EXISTS documents_embedding_idx
ON documents
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);
```

### Einbettungen erzeugen
{: #create-embeddings}

Mit der API von OpenAI kannst du Texte in Einbettungen umwandeln.

```typescript
import { OpenAI } from 'openai';

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * Converts text into embeddings (numerical vectors).
 *
 * @param texts - Array of text strings to convert
 * @returns Array of number arrays (vectors)
 */
async function createEmbeddings(texts: string[]): Promise<number[][]> {
  const response = await openai.embeddings.create({
    model: 'text-embedding-3-small',
    input: texts,
  });

  return response.data.map(item => item.embedding);
}
```

### Einbettungen speichern
{: #save-embeddings}

Speichere die Dokumente zusammen mit ihren Einbettungen in der Datenbank, damit du sie später wiederfinden kannst.

```typescript
import { Pool } from 'pg';

const db = new Pool({ connectionString: process.env.DATABASE_URL });

/**
 * Saves text and its embedding to the database.
 * The embedding is stored as a vector that pgvector can search through.
 *
 * @param content - The text to save
 * @param embedding - The embedding vector for this text
 * @returns The ID of the saved document
 */
async function saveEmbedding(
  content: string,
  embedding: number[]
): Promise<number> {
  const query = `
    INSERT INTO documents (content, embedding)
    VALUES ($1, $2)
    RETURNING id
  `;

  // Convert array to pgvector format
  const vectorString = `[${embedding.join(',')}]`;

  const result = await db.query(query, [content, vectorString]);
  return result.rows[0].id;
}
```

### Ähnliche Dokumente finden
{: #retrieve-similar-documents}

Mit der integrierten Ähnlichkeitssuche von pgvector findest du Dokumente, die deiner Suchanfrage inhaltlich nahekommen.

```typescript
/**
 * Finds the most similar documents to your search query.
 * pgvector handles the math - it finds vectors closest to your query vector.
 *
 * @param query - What you're searching for
 * @param limit - How many results to return (default: 5)
 * @returns Array of similar documents with their similarity scores
 */
async function retrieveSimilarDocuments(
  query: string,
  limit: number = 5
): Promise<Array<{ content: string; similarity: number }>> {
  // First, convert the search query into an embedding
  const [queryEmbedding] = await createEmbeddings([query]);

  // Then search for similar vectors in the database
  const searchQuery = `
    SELECT
      content,
      1 - (embedding <=> $1::vector) as similarity
    FROM documents
    ORDER BY embedding <=> $1::vector
    LIMIT $2
  `;

  // Convert embedding to pgvector format
  const vectorString = `[${queryEmbedding.join(',')}]`;

  const result = await db.query(searchQuery, [vectorString, limit]);
  return result.rows;
}
```

## Grenzen
{: #limitations}

Beim Einsatz von Worteinbettungen in RAG-Systemen stößt du auf einige Grenzen.

1. **Begrenztes Kontextfenster.** Einbettungen erfassen die allgemeine Bedeutung eines Textes. Bei längeren Passagen können jedoch Feinheiten oder Zusammenhänge verloren gehen. Stell dir einen Computer mit begrenztem Arbeitsspeicher vor. Er kann nur eine bestimmte Menge Text gleichzeitig im Speicher halten.

2. **Mehrdeutige Wörter.** Auch wenn sich zwei Einbettungen ähneln, passt ein Treffer nicht immer zur Suchanfrage. Das englische Wort „bank“ zum Beispiel kann ein Geldinstitut oder ein Flussufer bezeichnen. Wer nach dem einen sucht, bekommt womöglich Treffer zum anderen. Bei einer statischen Worteinbettung hat jedes Wort nur eine Position im Merkmalsraum, selbst wenn es mehrere Bedeutungen hat.

3. **Ungünstige Abschnittsgrenzen.** Ein Dokument in Abschnitte zu zerlegen ist ein bisschen so, als würdest du mit geschlossenen Augen einen Film in Szenen schneiden. Manchmal erwischst du ein Gespräch mittendrin. Im einen Abschnitt steht dann „Ich liebe …“, im nächsten „… Schokoladenkuchen“. Die Suche findet vielleicht die Liebeserklärung. Wem oder was sie gilt, bleibt offen.

## Quellen
{: #references}

- [Wortherkunft von „semantic“](https://www.etymonline.com/search?q=semantic)
- [Semantik](https://en.wikipedia.org/wiki/Semantics)
- [Kosinusähnlichkeit](https://www.wikiwand.com/en/articles/Cosine_similarity)
- Tutorial zu Worteinbettungen der Carnegie Mellon University
- [OpenAI-Leitfaden zu Einbettungen](https://platform.openai.com/docs/guides/embeddings)

<p class="source"><a href="https://github.com/yusufcanb/yusufcanb/blob/master/Articles/2025/07/Demystifying%20RAGs%20with%20Word%20Embeddings.md">Originalartikel auf GitHub</a></p>
