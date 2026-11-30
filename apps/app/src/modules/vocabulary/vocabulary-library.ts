import { z } from "zod";
import aWords from "@/modules/vocabulary/data/words/a.json";
import bWords from "@/modules/vocabulary/data/words/b.json";
import cWords from "@/modules/vocabulary/data/words/c.json";
import dWords from "@/modules/vocabulary/data/words/d.json";
import eWords from "@/modules/vocabulary/data/words/e.json";
import fWords from "@/modules/vocabulary/data/words/f.json";
import gWords from "@/modules/vocabulary/data/words/g.json";
import hWords from "@/modules/vocabulary/data/words/h.json";
import iWords from "@/modules/vocabulary/data/words/i.json";
import jWords from "@/modules/vocabulary/data/words/j.json";
import kWords from "@/modules/vocabulary/data/words/k.json";
import lWords from "@/modules/vocabulary/data/words/l.json";
import mWords from "@/modules/vocabulary/data/words/m.json";
import nWords from "@/modules/vocabulary/data/words/n.json";
import oWords from "@/modules/vocabulary/data/words/o.json";
import pWords from "@/modules/vocabulary/data/words/p.json";
import qWords from "@/modules/vocabulary/data/words/q.json";
import rWords from "@/modules/vocabulary/data/words/r.json";
import sWords from "@/modules/vocabulary/data/words/s.json";
import tWords from "@/modules/vocabulary/data/words/t.json";
import uWords from "@/modules/vocabulary/data/words/u.json";
import vWords from "@/modules/vocabulary/data/words/v.json";
import wWords from "@/modules/vocabulary/data/words/w.json";
import xWords from "@/modules/vocabulary/data/words/x.json";
import yWords from "@/modules/vocabulary/data/words/y.json";
import zWords from "@/modules/vocabulary/data/words/z.json";
import { vocabularyWordShapeSchema } from "@/modules/vocabulary/vocabulary.schema";
import type { VocabularyWord } from "@/modules/vocabulary/vocabulary.types";

export const vocabularyLibrary: readonly VocabularyWord[] = z
  .array(vocabularyWordShapeSchema)
  .parse([
    ...aWords,
    ...bWords,
    ...cWords,
    ...dWords,
    ...eWords,
    ...fWords,
    ...gWords,
    ...hWords,
    ...iWords,
    ...jWords,
    ...kWords,
    ...lWords,
    ...mWords,
    ...nWords,
    ...oWords,
    ...pWords,
    ...qWords,
    ...rWords,
    ...sWords,
    ...tWords,
    ...uWords,
    ...vWords,
    ...wWords,
    ...xWords,
    ...yWords,
    ...zWords,
  ]);

const vocabularyWordsById = new Map(
  vocabularyLibrary.map((word) => [word.id, word])
);

export function findVocabularyWord(id: string): VocabularyWord | undefined {
  return vocabularyWordsById.get(id);
}
