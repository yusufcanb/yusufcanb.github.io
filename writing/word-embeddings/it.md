---
layout: article
kind: article
lang: it
published: false
translation_key: word-embeddings
title: Capire la RAG con i word embedding
permalink: /it/scritti/capire-la-rag-con-i-word-embedding/
---

> Prima di addentrarti nella lettura, ti consiglio di dare un’occhiata ai [termini chiave](#key-terms) e di giocare per due o tre minuti a [Semantris](https://research.google.com/semantris/) di Google. Ti farai un’idea di come le parole si legano tra loro in base al significato.

<details>
  <summary>In questo articolo</summary>
  <ol>
    <li><a href="#key-terms">Termini chiave</a></li>
    <li><a href="#words-in-a-coordinate-system">Le parole in un sistema di coordinate</a></li>
    <li><a href="#understanding-feature-space">Come funziona lo spazio delle caratteristiche</a></li>
    <li><a href="#embedding-models-translating-words-to-numbers">I modelli di embedding (dalle parole ai numeri)</a></li>
    <li><a href="#rag-architecture-with-word-embeddings">L’architettura di un sistema RAG con i word embedding</a></li>
    <li><a href="#code-snippets">Esempi di codice</a>
      <ol>
        <li><a href="#vector-database-pgvector-snippets">Configurare il database vettoriale con pgvector</a></li>
        <li><a href="#create-embeddings">Creare gli embedding</a></li>
        <li><a href="#save-embeddings">Salvare gli embedding</a></li>
        <li><a href="#retrieve-similar-documents">Recuperare documenti simili</a></li>
      </ol>
    </li>
    <li><a href="#limitations">Limiti</a></li>
    <li><a href="#references">Riferimenti</a></li>
  </ol>
</details>

## Termini chiave
{: #key-terms}

- **Semantico** significa «che riguarda il significato».<br>
   <small>Il termine inglese «semantic», attestato dalla metà del Seicento, deriva dal francese «sémantique», a sua volta dal greco «sēmantikos» (significativo), da «sēmainein» (significare), da «sēma» (segno).</small>

- La **semantica** è la disciplina che studia il significato linguistico. Si chiede che cosa sia il significato, come lo acquisiscano le parole e in che modo il significato di un’espressione complessa dipenda da quello delle sue parti.

- La **similarità del coseno** misura quanto si somigliano due **vettori** indipendentemente dalla loro lunghezza. Si calcola prendendo il coseno dell’angolo compreso tra i due vettori. I valori vanno da −1 (versi opposti) a 1 (stessa direzione e stesso verso).

- Un **word embedding** rappresenta una parola sotto forma di vettore numerico in uno spazio a più dimensioni. Ogni dimensione corrisponde a una caratteristica astratta. Questo ci permette di eseguire operazioni matematiche sulle parole.

- Lo **spazio delle caratteristiche** è lo spazio matematico in cui si collocano gli embedding. Se le parole fossero città, lo spazio delle caratteristiche sarebbe la carta geografica. Ogni dimensione rappresenta una caratteristica e la coordinata lungo quella dimensione contribuisce a posizionare la parola in base al suo significato. In questo spazio, parole dal significato simile si trovano vicine.

- Un **database vettoriale** è un database specializzato nell’archiviazione e nella ricerca di embedding (vettori). Mentre in un database tradizionale si cercano spesso corrispondenze esatte, in un database vettoriale si cercano elementi in base alla loro somiglianza. È un po’ come cercare parole «vicine» per significato.

## Le parole in un sistema di coordinate
{: #words-in-a-coordinate-system}

I word embedding sono semplicemente **rappresentazioni numeriche delle parole sotto forma di vettori** in uno spazio delle caratteristiche a più dimensioni. Immagina di assegnare delle coordinate alle parole. Ogni dimensione rappresenta una caratteristica astratta.

Per esempio, in uno [spazio delle caratteristiche a tre dimensioni](#understanding-feature-space) potremmo avere queste coordinate.

- «gatto» → `[0.2, 0.8, 0.5]`
- «cane» → `[0.3, 0.9, 0.4]`
- «automobile» → `[0.9, 0.1, 0.2]`

Nota come «gatto» e «cane» abbiano coordinate simili (sono entrambi animali domestici), mentre «automobile» si trova lontano. Nella pratica, un modello come text-embedding-3-small di OpenAI utilizza 1.536 dimensioni per cogliere relazioni molto più complesse.

## Come funziona lo spazio delle caratteristiche
{: #understanding-feature-space}

Che cos’è, in concreto, uno spazio delle caratteristiche? Ogni sua dimensione rappresenta una «caratteristica» astratta.

Oltre le tre o quattro dimensioni facciamo fatica a immaginare uno spazio. Per capire come funziona, partiamo dal caso più semplice e aggiungiamo una dimensione alla volta.

**Una dimensione (1D) — Temperatura**

Con una sola dimensione possiamo rappresentare un solo aspetto. Le parole si dispongono lungo un unico asse.

<figure>
  <a href="{{ '/writing/word-embeddings/1d-feature-space.png' | relative_url }}"><img src="{{ '/writing/word-embeddings/1d-feature-space.png' | relative_url }}" width="493" height="149" loading="lazy" alt="Lungo l’asse, dal freddo al caldo, troviamo il ghiaccio a −1, la neve a −0,5, l’acqua a 0, il tè a 0,5 e il fuoco a 1."></a>
</figure>

**Due dimensioni (2D) — Temperatura e grandezza**

Ora possiamo rappresentare due caratteristiche! Osserva come «iceberg» e «ghiaccio» abbiano in comune il freddo ma differiscano per grandezza.

<figure>
  <a href="{{ '/writing/word-embeddings/2d-feature-space.png' | relative_url }}"><img src="{{ '/writing/word-embeddings/2d-feature-space.png' | relative_url }}" width="480" height="386" loading="lazy" alt="Un ghiacciaio, la neve e un cubetto di ghiaccio si trovano tutti sul lato freddo del grafico, ad altezze diverse a seconda della loro grandezza."></a>
</figure>

**Tre dimensioni (3D) — Temperatura, grandezza e origine naturale o artificiale**

Ogni dimensione in più ci permette di esprimere più sfumature.

<figure>
  <a href="{{ '/writing/word-embeddings/3d-feature-space.png' | relative_url }}"><img src="{{ '/writing/word-embeddings/3d-feature-space.png' | relative_url }}" width="719" height="569" loading="lazy" alt="Un terzo asse, dall’artificiale al naturale, aiuta a distinguere il tè, l’acqua, la neve, il fuoco e un ghiacciaio."></a>
</figure>

**Come rappresentare in codice uno spazio delle caratteristiche a tre dimensioni**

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

## I modelli di embedding (dalle parole ai numeri)
{: #embedding-models-translating-words-to-numbers}

Un modello di embedding è come un traduttore specializzato che trasforma le parole in numeri. Proprio come due traduttori possono interpretare lo stesso testo in modo leggermente diverso, due modelli di embedding possono produrre rappresentazioni numeriche diverse.

```
"What is the weather today?"
    ↓
[Embedding Model]
    ↓
[0.23, -0.67, 0.91, ..., 0.45] (Size of model's feature space)
```

**Di cosa tenere conto quando si sceglie un modello di embedding?**

- La **finestra di contesto** indica quanto testo il modello può elaborare in una volta sola.

- La **dimensione dei segmenti** (*chunk size*) indica quanto testo si converte in un singolo embedding. Ciascun segmento è la porzione di testo che diventerà un vettore.

**Alcuni modelli di embedding diffusi**

<div class="table-scroll" tabindex="0" role="region" aria-label="Confronto tra modelli di embedding" markdown="block">

| Modello                | Fornitore   | Dimensioni | Finestra di contesto            |
| ---------------------- | ----------- | ---------- | ------------------------------- |
| text-embedding-3-small | OpenAI      | 1.536      | 8.191 token (circa 6.000 parole) |
| text-embedding-3-large | OpenAI      | 3.072      | 8.191 token (circa 6.000 parole) |
| all-MiniLM-L6-v2       | Open source | 384        | 256 token (circa 200 parole)     |
| all-mpnet-base-v2      | Open source | 768        | 384 token (circa 300 parole)     |
| e5-large-v2            | Open source | 1.024      | 512 token (circa 400 parole)     |
| instructor-xl          | Open source | 768        | 512 token (circa 400 parole)     |
| voyage-2               | Voyage AI   | 1.024      | 4.096 token (circa 3.000 parole) |
| embed-english-v3.0     | Cohere      | 1.024      | 512 token (circa 400 parole)     |

</div>

## L’architettura di un sistema RAG con i word embedding
{: #rag-architecture-with-word-embeddings}

<figure>
  <a href="{{ '/writing/word-embeddings/rag-architecture.png' | relative_url }}"><img src="{{ '/writing/word-embeddings/rag-architecture.png' | relative_url }}" width="2440" height="743" loading="lazy" alt="Un modello trasforma i documenti in vettori da archiviare. Al momento della ricerca, lo stesso modello genera un vettore per la domanda. Il sistema lo usa per recuperare documenti simili, su cui un modello linguistico basa la sua risposta."></a>
</figure>

## Esempi di codice
{: #code-snippets}

### Configurare il database vettoriale con pgvector
{: #vector-database-pgvector-snippets}

Abilita l’estensione pgvector nel tuo database PostgreSQL. Il codice che segue crea una tabella in cui salvare i documenti e i rispettivi embedding.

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

### Creare gli embedding
{: #create-embeddings}

Usa l’API di OpenAI per convertire il testo in embedding.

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

### Salvare gli embedding
{: #save-embeddings}

Salva i documenti e i relativi embedding nel database per poterli recuperare in seguito.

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

### Recuperare documenti simili
{: #retrieve-similar-documents}

Usa la funzione di ricerca per similarità integrata in pgvector per trovare documenti simili alla tua richiesta.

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

## Limiti
{: #limitations}

L’uso dei word embedding nei sistemi RAG presenta alcuni limiti.

1. **Finestra di contesto.** Gli embedding colgono il senso generale di un testo, ma nei passaggi più lunghi possono perdere alcune sfumature o parte del contesto. Pensa a un computer con poca RAM. La quantità di testo che può tenere in memoria in un dato momento è limitata.

2. **Ambiguità semantica.** A embedding simili non corrispondono sempre contenuti pertinenti. Se cerchi la parola inglese «bank» nel senso di «banca», potresti trovare documenti in cui «bank» indica la riva di un fiume, e viceversa. Ricorda che, se assegniamo a ogni parola un solo vettore, quella parola può occupare un unico punto nello spazio delle caratteristiche.

3. **Difficoltà nella segmentazione.** Dividere un documento in segmenti è come tagliare un film a occhi chiusi per separare le scene. A volte spezzi a metà una conversazione e in un segmento rimane «Amo…», mentre nell’altro finisce «…la torta al cioccolato». Il sistema potrebbe recuperare la dichiarazione d’amore senza scoprire che cosa ama davvero chi la pronuncia.

## Riferimenti
{: #references}

- [Etimologia del termine inglese «semantic»](https://www.etymonline.com/search?q=semantic)
- [La semantica come disciplina](https://en.wikipedia.org/wiki/Semantics)
- [Similarità del coseno](https://www.wikiwand.com/en/articles/Cosine_similarity)
- Tutorial sui word embedding della Carnegie Mellon University
- [Guida di OpenAI agli embedding](https://platform.openai.com/docs/guides/embeddings)

<p class="source"><a href="https://github.com/yusufcanb/yusufcanb/blob/master/Articles/2025/07/Demystifying%20RAGs%20with%20Word%20Embeddings.md">Articolo originale su GitHub</a></p>
