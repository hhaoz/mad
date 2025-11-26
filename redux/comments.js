import * as ActionTypes from './ActionTypes';

export const comments = (state = { errMess: null, comments: [] }, action) => {
  switch (action.type) {
    case ActionTypes.ADD_COMMENTS:
      return { ...state, errMess: null, comments: action.payload };
    case ActionTypes.COMMENTS_FAILED:
      return { ...state, errMess: action.payload };
    case ActionTypes.ADD_COMMENT:
      const comment = action.payload;
      // Kiểm tra xem comment đã tồn tại chưa để tránh duplicate (nếu có ID từ server)
      if (comment.id) {
        const commentExists = state.comments.some(c => c.id === comment.id);
        if (commentExists) {
          return state; // Comment đã tồn tại, không cần thêm lại
        }
      }
      // Chỉ tạo ID mới nếu comment chưa có ID (từ server sẽ có ID sẵn)
      const commentWithId = comment.id 
        ? comment 
        : { ...comment, id: (state.comments.length > 0 ? Math.max(...state.comments.map(c => c.id)) : -1) + 1 };
      return { ...state, comments: state.comments.concat(commentWithId) };
    default:
      return state;
  }
};