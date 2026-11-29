const NoticeItem = ({ notice, onClick }) => {
  return (
    <div className="notice-item" onClick={onClick}>
      <span className="notice-type">
        {notice.type === "ALL" ? "전체 공지" : "건물 공지"}
      </span>

      <h3>{notice.title}</h3>

      <p>{notice.content}</p>

      <div className="notice-info">
        <span>작성자 {notice.createdBy}</span>
        <span>조회 {notice.viewCount}</span>
      </div>
    </div>
  );
};

export default NoticeItem;
