# Herkunft der H5P-Bibliotheken

Diese Ordner sind die unveränderten Laufzeit-Bibliotheken des H5P-Hubs (H5P Group / Joubel und
Autoren laut `library.json`, Lizenzen dort bzw. im jeweiligen Repo unter github.com/h5p). Sie
werden von `scripts/h5p-export.mjs` in jedes `.h5p`-Paket gelegt, damit der Upload in Moodle auch
klappt, wenn die Inhaltstypen dort noch nicht installiert sind. H5P prüft beim Upload auch die
Editor-Abhängigkeiten, deshalb liegen die `H5PEditor.*`-Ordner mit dabei.

Bezogen am 2026-12-08 aus dem npm-Paket `@missing-elements/h5p-libraries@1.1.2` (Ordner `parts/`,
Quelle laut Paket: hub-api.h5p.org). Stichprobe: H5P.Column 1.22.0, H5P.Question 1.5.57,
H5P.Blanks 1.14.37 sind dateigleich mit github.com/h5p (master); H5P.MultiChoice 1.16.27 ist
gleich dem Release-Commit „Bump to 1.16.27“.

| Bibliothek | Version |
|---|---|
| FontAwesome | 4.5.4 |
| H5P.AdvancedText | 1.1.14 |
| H5P.Blanks | 1.14.37 |
| H5P.Column | 1.22.0 |
| H5P.Components | 1.0.102 |
| H5P.FontIcons | 1.0.6 |
| H5P.InteractiveBook | 1.15.1 |
| H5P.JoubelUI | 1.3.45 |
| H5P.MultiChoice | 1.16.27 |
| H5P.Question | 1.5.57 |
| H5P.TextUtilities | 1.3.0 |
| H5P.Transition | 1.0.4 |
| H5PEditor.ColorSelector | 1.3.1 |
| H5PEditor.RangeList | 1.0.13 |
| H5PEditor.ShowWhen | 1.0.9 |
| H5PEditor.TableList | 1.0.4 |
| H5PEditor.VerticalTabs | 1.3.14 |
| jQuery.ui | 1.10.22 |
