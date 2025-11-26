import * as ActionTypes from './ActionTypes';

export const comments = (state = { errMess: null, comments: [] }, action) => {
  switch (action.type) {
    case ActionTypes.ADD_COMMENTS:
      return { ...state, errMess: null, comments: action.payload };
    case ActionTypes.COMMENTS_FAILED:
      return { ...state, errMess: action.payload };
    case ActionTypes.ADD_COMMENT:
      const comment = action.payload;
      // Tạo ID mới dựa trên ID lớn nhất hiện có + 1, hoặc 0 nếu mảng rỗng
      const maxId = state.comments.length > 0 
        ? Math.max(...state.comments.map(c => c.id))
        : -1;
      comment.id = maxId + 1;
      return { ...state, comments: state.comments.concat(comment) };
    default:
      return state;
  }
};