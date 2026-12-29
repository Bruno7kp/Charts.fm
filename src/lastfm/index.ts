import LastFmApiWrapper from './lastfm';
const LastFm = new LastFmApiWrapper(import.meta.env.VUE_APP_LAST_FM_KEY);
export default LastFm;
