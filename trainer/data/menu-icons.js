// The column of icons on the left of the camera's MENU screen, and which menu tabs sit under each icon.
// Source: the menu screens shown in the official X-T5 owner's manual (firmware 4.30), on "Using the Menus"
// (about_this_camera/use_menu/) and on each menu's own page. The trainer draws its own simple versions
// of the icons; the manual's pictures are not copied.
window.XT5 = window.XT5 || {};
XT5.menuIcons = {
  // The icons in each menu, top to bottom: the photo menu (MENU/OK with the STILL/MOVIE dial on STILL)
  // and the playback menu (MENU/OK during playback).
  columns: {
    shooting: ['iq', 'af-mf', 'shooting', 'flash', 'movie', 'setup', 'network'],
    playback: ['playback', 'setup', 'network']
  },
  icons: [
    { id: 'iq', label: 'Image quality', look: 'the letters I.Q.', tabs: ['image-quality-tab'] },
    { id: 'af-mf', label: 'Focus', look: 'AF above MF', tabs: ['af-mf-tab'] },
    { id: 'shooting', label: 'Shooting', look: 'a camera', tabs: ['shooting-tab'] },
    { id: 'flash', label: 'Flash', look: 'a lightning bolt', tabs: ['flash-tab'] },
    { id: 'movie', label: 'Movie', look: 'a film camera with two reels', tabs: ['movie-tab'] },
    // An icon holding several tabs opens a list of folders, one per tab, under the title the camera shows.
    {
      id: 'setup', label: 'Set-up', look: 'a wrench', name: 'Set-up menus', title: 'SET UP', manual: 'menu_setup/',
      what: 'Settings for the camera itself rather than for each photo. The wrench opens a list of six folders, with SET UP at the top of the screen. Highlight a folder and press ▶ or MENU/OK to see the settings inside it; ◀ takes you back to the list of folders.',
      tabs: ['user-setting', 'sound-setting', 'screen-setting', 'button-dial-setting', 'power-management', 'save-data-setting']
    },
    { id: 'network', label: 'Network/USB', look: 'a wavy line', tabs: ['network-usb-setting'] },
    { id: 'playback', label: 'Playback', look: 'a ▶ in a box', tabs: ['play-back-menu'] }
  ],
  // Shown on every icon's card: the MY tab isn't drawn in the trainer, because it only exists once you fill it.
  my: 'A MY icon appears at the bottom of the column once you have added items to MY MENU, with the first MY MENU SETTING in USER SETTING (the one for photos). Until then the camera shows no MY tab.'
};
