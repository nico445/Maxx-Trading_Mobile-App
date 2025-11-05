import {UserStore} from './UserStore';

const userStore = UserStore.create();

export const stores = {
  userStore,
};

window.MobxStore = stores;
