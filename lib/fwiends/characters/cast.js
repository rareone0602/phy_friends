/*
 * The cast: every friend's owner, how the friend is written, and who knows whom (lib/fwiends/src/cast.js).
 *
 * name     The friend's name as its owner writes it.
 * pronoun  As the owner gave it; "they" until told.
 * species  Two or three lower-case words, as the friend's label on the gallery gives them.
 * looks    What there is to see, for a reader who cannot see it.
 * credit   The owner's handle and page, as the gallery credits them.
 * agreed   What the owner has agreed to: 'gallery', anything on the phy's fwiends page, its toys and
 *          games included; and 'video', apart only because videos are published elsewhere (YouTube, say).
 * voice    true only if the owner has given the friend lines; otherwise the friend speaks in marks.
 *
 * The gallery (index.html) is written from this file as it opens, in this order, and the last page of the ruled sea keeps it.
 *
 * know lists pairs of friends whose owners know each other in real life; everyone else is a
 * stranger to everyone but the host. optIn says with whom each owner has agreed to touch or rivalry:
 * 'anybody', or a list of friends. It takes both owners' yes, so phy's alone lets nobody touch
 * anybody. Add to either only when phy says so.
 */
PhyFriends.cast.define({
  host: 'phy',
  friends: {
    howdi: {
      name: 'Howdi', pronoun: 'he', species: 'sky-blue wolf',
      looks: 'a sky-blue wolf',
      credit: { handle: '@howdi1129', href: 'https://x.com/howdi1129' }, agreed: ['gallery', 'video'],
    },
    yuanyuan: {
      name: 'YuanYuan', pronoun: 'he', species: 'lavender-haired cat',
      looks: 'a white cat in a navy yukata, with a lavender mop, a curl on his crown, red-brown eyes and a red-and-white cord round one ankle',
      credit: { handle: '@Milk_YuanYuan', href: 'https://x.com/Milk_YuanYuan' }, agreed: ['gallery', 'video'],
    },
    phy: {
      name: 'phy', pronoun: 'they', species: 'tuxedo eevee',
      looks: 'a tuxedo eevee, with cookies-and-cream crumbs on their ruff and tail',
      credit: { handle: 'linkedin', href: 'https://www.linkedin.com/in/po-hung-yeh-6a8134116' }, agreed: ['gallery', 'video'], voice: true,
    },
    fruit: {
      name: 'Fruit', pronoun: 'he', species: 'navy-blue wolf',
      looks: 'a navy-blue wolf with small cyan horns, a spiky royal-blue mop, grey-tipped ears, red eyes, little teal bat wings and a big navy tail with a lighter blue end',
      credit: { handle: 'fb/cheekullowo', href: 'https://www.facebook.com/cheekullowo/' }, agreed: ['gallery', 'video'],
    },
    yuda: {
      name: 'Yuda', pronoun: 'he', species: 'slate-blue wolf',
      looks: 'a slate-blue wolf with white eyebrow spots and a cyan bandana',
      credit: { handle: '@YuDa_Hay', href: 'https://x.com/YuDa_Hay' }, agreed: ['gallery', 'video'],
    },
    terry: {
      name: 'Terry', pronoun: 'he', species: 'yellow plush toy',
      looks: 'a yellow plush toy with huge floppy ears, a fluffy bib and dark felt soles',
      credit: { handle: '@FreshSnails_x_6', href: 'https://x.com/FreshSnails_x_6' }, agreed: ['gallery', 'video'],
    },
    brian: {
      name: 'Brian', pronoun: 'he', species: 'cream fox',
      looks: 'a cream fox in an orange newsboy cap and a green bandana, with one amber eye and one blue',
      credit: { handle: 'fb/brian.ren.856964', href: 'https://www.facebook.com/brian.ren.856964/' }, agreed: ['gallery', 'video'],
    },
    mumuyou: {
      name: 'mumuyou', pronoun: 'he', species: 'white fox',
      looks: 'a white fox with a blond mop, sky-blue ears, a blue diamond on his forehead, one blue eye and one yellow',
      credit: { handle: 'fb/MuMuYouo', href: 'https://www.facebook.com/MuMuYouo' }, agreed: ['gallery', 'video'],
    },
    kevin: {
      name: 'K3V1N', pronoun: 'he', species: 'ice-blue cat',
      looks: 'an ice-blue cat with a yellow mark on his forehead, one eye blue over mint and the other orange over yellow, and a white-tipped tail',
      credit: { handle: '@K3V1N_V01D', href: 'https://x.com/K3V1N_V01D' }, agreed: ['gallery', 'video'],
    },
    bardell: {
      name: 'BarDell', pronoun: 'he', species: 'maple syrup puppy',
      looks: 'a cream puppy with a shaggy crimson mop and a curl on top, chocolate-brown ears and feet, amber eyes and a red-tipped tail',
      credit: { handle: 'bardell_kc', href: 'https://sites.google.com/view/bardell-kc' }, agreed: ['gallery', 'video'],
    },
    weiwei: {
      name: 'WeiWei', pronoun: 'he', species: 'orange fox',
      looks: 'an orange fox with a white mop, white eyebrows, a white muzzle and a big white ruff, pink inner ears, one eye blue over mint and the other brown over yellow, and a bushy tail with a peach end',
      credit: { handle: 'fb/Aawei1105', href: 'https://www.facebook.com/Aawei1105/' }, agreed: ['gallery', 'video'],
    },
    mosing: {
      name: 'mosing', pronoun: 'he', species: 'black dragon',
      looks: 'a black dragon with a spiky black mop, two cyan horns, big ears cyan inside and at the tips, a white diamond and cyan spots on his forehead, a white muzzle and a big white ruff, one eye green and the other amber, and a tail with cyan fins',
      credit: { handle: 'fb/furry.QAQ', href: 'https://www.facebook.com/furry.QAQ' }, agreed: ['gallery', 'video'],
    },
    yawei: {
      name: 'Yawei', pronoun: 'he', species: 'sky-blue dragon',
      looks: 'a sky-blue dragon with a big spiky white mane, two long white horns and a white crest between them, long pale grey-blue ears, dark red eyes under white spots, small teal wings with a yellow streak, and a tail banded in yellow and white with a white tuft',
      credit: { handle: 'fb/yaweithedragon', href: 'https://www.facebook.com/yaweithedragon' }, agreed: ['gallery', 'video'],
    },
    cowosus: {
      name: 'cowosus', pronoun: 'he', species: 'australian shepherd',
      looks: 'a white Australian Shepherd like a pineapple, with golden thighs scaled in orange diamonds, a ruff and tail tipped with green leaves, a lime patch round one eye, one folded ear, a red-tipped curl, a mint band across his muzzle and blue eyes, the left one orange at the bottom',
      credit: { handle: 'linktr.ee/cowosus', href: 'https://linktr.ee/cowosus' }, agreed: ['gallery', 'video'],
    },
    raze: {
      name: 'Raze', pronoun: 'he', species: 'dark-teal dragon',
      looks: 'a dark-teal dragon in a short-sleeved teal hoodie with white headphones round his neck, with one cyan horn, big ears tipped in teal and purple, a cyan fringe swept over one eye, one eye cyan and the other lavender, and a slim tail ending in a teal tuft',
      credit: { handle: 'fb/huang.alan.9279', href: 'https://www.facebook.com/huang.alan.9279/' }, agreed: ['gallery', 'video'],
    },
    tanyuan: {
      name: 'tanyuan', pronoun: 'he', species: 'tan dog',
      looks: 'a tan dog in a blue-grey hoodie, with a white mop streaked with red, red eyes and one folded ear',
      credit: { handle: '@tanyuan_UwU', href: 'https://x.com/tanyuan_UwU' }, agreed: ['gallery', 'video'],
    },
    alfie: {
      name: 'Alfie', pronoun: 'they', species: 'coral tabby cat',
      looks: 'a coral tabby cat in round glasses, with a red mark on the forehead, amber eyes and a bushy coral tail',
      credit: { handle: '@alfiecat_djq', href: 'https://x.com/alfiecat_djq' }, agreed: ['gallery', 'video'],
    },
    teni: {
      name: 'Teni', pronoun: 'he', species: 'cyan-haired glaceon',
      looks: 'a Glaceon with a cyan bob that ends in dark-teal diamonds, a curl on the crown and a diamond-tipped tail',
      credit: { handle: '@foxx_manome', href: 'https://x.com/foxx_manome' }, agreed: ['gallery', 'video'],
    },
    whitedeer: {
      name: 'WhiteDeer', pronoun: 'he', species: 'ocean deer',
      looks: 'a pale blue deer with branched blue antlers and a white face, in a sailor suit with a navy collar and neckerchief and a white sailor hat with a gold anchor',
      credit: { handle: 'fb/bai.lu.149190', href: 'https://www.facebook.com/bai.lu.149190/' }, agreed: ['gallery', 'video'],
    },
    jiaoyue: {
      name: 'jiaoyue', pronoun: 'he', species: 'lavender dog',
      looks: 'a lavender dog with a white face and chest, pale blue eyes, white paws and a big purple tail with a white end',
      credit: { handle: 'github/Louis0325', href: 'https://github.com/Louis0325' }, agreed: ['gallery', 'video'],
    },
    claude: {
      name: 'Claude', pronoun: 'it', species: 'language model',
      looks: 'the machine that drew this page, as it appears in Claude Code: a small terracotta block with two tall eyes, a stub of an arm on each side and four short legs',
      credit: { handle: '@AnthropicAI', href: 'https://x.com/AnthropicAI' }, agreed: ['gallery', 'video'],
    },
  },
  know: [['yuda', 'fruit']],
  optIn: { phy: 'anybody' },
});
