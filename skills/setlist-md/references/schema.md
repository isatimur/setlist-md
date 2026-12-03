# Setlist JSON

One file is one show. The JSON Schema is in [../schema.json](../schema.json).

## The show

| Field | Required | Type | Limit | What it holds |
| --- | --- | --- | --- | --- |
| `title` | yes | text | 80 characters | The show, such as "Club night". |
| `sets` | yes | list of sets | 1 to 10 | The sets, in playing order. |
| `artist` | no | text | 60 characters | The band, DJ or choir. Shown large at the top. Without it, `title` is shown large. |
| `venue` | no | text | 60 characters | |
| `date` | no | text | 40 characters | Free text, such as "Fri 12 June". |
| `mode` | no | `stage`, `pocket` or `crew` | | Default `stage`. |
| `theme` | no | `gaffer`, `jazz`, `festival`, `neon` or `folk` | | Default `gaffer`. See [themes.md](themes.md). |
| `paper` | no | `a4` or `letter` | | Default `a4`. |
| `orientation` | no | `portrait` or `landscape` | | Default `portrait`. |
| `copies` | no | whole number, 1 to 6 | | Pocket mode only: repeat the strips this many times on the page. |
| `lang` | no | language tag | | Default `en`. `ar`, `he`, `fa` and `ur` set the page right to left. |
| `$schema` | no | URL | | Lets editors check the file. |

Any other field is an error.

## A set

| Field | Required | Type | What it holds |
| --- | --- | --- | --- |
| `songs` | yes | list of songs | 1 to 40 songs. |
| `name` | no | text, 40 characters | Default "Set 1", "Set 2", and so on, or "Encore". |
| `break` | no | whole number, 1 to 180 | Minutes of break after this set. |
| `encore` | no | true or false | The set prints on the page of the set before it, after an Encore divider. The first set cannot be an encore. |

## A song

A song is a plain text title, or an object:

| Field | Type | What it holds |
| --- | --- | --- |
| `title` | text, 80 characters | Required. |
| `key` | text, 12 characters | `Am`, `F#`, or a DJ key such as `8A`. |
| `bpm` | whole number, 20 to 400 | Tempo. Three or more tempos in a set draw a BPM flow line. |
| `length` | `m:ss` | Such as `3:45`. Running times add these up. |
| `capo` | whole number, 1 to 12 | Prints "Capo 2". |
| `tuning` | text, 24 characters | Such as `Drop D`. |
| `segue` | true or false | The song runs straight into the next one. Prints an arrow. |
| `note` | text, 120 characters | A short reminder. Shown on the stage and crew sheets. |
| `cue` | text, 160 characters | A light or sound cue. Crew sheet only. |
| `change` | text, 120 characters | An instrument change. Crew sheet only. |

## What each sheet shows

| | Stage | Pocket | Crew |
| --- | --- | --- | --- |
| Title | huge | small | table |
| Key and BPM | yes | yes | yes |
| Capo, tuning, note | yes | no | yes |
| Segue arrow | yes | yes | yes |
| Length | no | no | yes |
| Cue, instrument change | no | no | yes |
| Set time and show time | yes | yes | yes |
| BPM flow line | yes | no | yes |

## Running time

Set times add up the `length` of each song. A time that ends in `+` means some songs have no length. Breaks are listed on their own: "End of show" shows the playing time, and the time with breaks. A break after the last set is not counted.

## Example

```json
{
  "artist": "Honey & Brass",
  "title": "Wedding of Ines and Tomas",
  "venue": "Wren Hall",
  "date": "Sat 19 September",
  "theme": "folk",
  "paper": "letter",
  "sets": [
    {
      "name": "Dinner",
      "break": 30,
      "songs": [
        { "title": "Morning Glory Waltz", "key": "G", "bpm": 92, "length": "3:30" },
        { "title": "Orchard Lane", "key": "D", "capo": 2, "length": "3:10", "segue": true },
        "Kitchen Light"
      ]
    }
  ]
}
```
