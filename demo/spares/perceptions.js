/* What 46 people took two phrases to mean, as a chance in 100: the "Probably" and "About Even" columns of probly.csv
   in zonination/perceptions (https://github.com/zonination/perceptions), the answers to a poll on Reddit's
   r/samplesize in 2015, one per respondent and in the file's order. The file's other fifteen phrases are left out.
   The data is under the MIT license, copyright (c) 2016 Zoni Nation, whose text sits beside this file in
   perceptions-LICENSE; README.md's Licence section names it as an exception to the repository's own licence. */
(function () {
  'use strict';
  const spares = window.PhySpares = window.PhySpares || {};
  spares.perceptions = Object.freeze({
    probably: Object.freeze([75, 51, 70, 70, 75, 75, 45, 80, 80, 70, 75, 75, 55, 60, 65, 80, 60, 75, 75, 75, 75, 60, 85,
      85, 80, 75, 60, 85, 76, 65, 55, 90, 90, 65, 60, 80, 80, 80, 80, 90, 50, 70, 65, 75, 60, 68]),
    aboutEven: Object.freeze([50, 50, 50, 50, 50, 50, 45, 50, 50, 52, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 49,
      50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 50, 40, 50, 50, 52, 50, 48, 50, 45, 50, 50, 50, 49]),
  });
})();
