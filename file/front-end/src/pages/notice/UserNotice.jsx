import Header from '../../common/Header.jsx';
import Footer from '../../common/Footer.jsx';
import { useEffect, useState } from "react";
import noticeApi from "./NoticeApi.jsx";
import axios from 'axios';
import DOMPurify from 'dompurify';
import styles from "./UserNotice.module.css";
import Breadcrumb from '../../common/Breadcrumb';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import PageTitle from '../../common/PageTitle';

function UserNotice() {
  // 알림 바로가기를 위한 변수
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();
  const [notices, setNotices] = useState([]);
  const [selected, setSelected] = useState(null);
  const [buildings, setBuildings] = useState([]);   // [{ buildingId, buildingName }]
  const mode = id ? "detail" : "list"

  // 검색, 건물 필터, 페이지네이션
  const [keyword, setKeyword] = useState("");
  const [noticeFilter, setNoticeFilter] = useState(0);   // 0 = 전체
  const [page, setPage] = useState(1);
  const pageSize = 6;

  // 알림센터에서 state로 넘어온 경우 → 주소에 id가 붙은 상세 주소로 이동
  useEffect(() => {
    const noticeId = location.state?.noticeId;
    if (noticeId && !id) {
      navigate(`/notice/${noticeId}`, { replace: true });
    }
  }, [location.key]);

  // 공지사항 조회 (처음 한 번)
  useEffect(() => {
    const fetchNotices = async () => {
      try {
        const res = await noticeApi.findAll();
        setNotices(res.data || []);
      } catch (error) {
        console.error("공지사항 조회 실패:", error);
      }
    };
    fetchNotices();
  }, []);

  // 건물 이름 목록 조회 (사용자용 API)
  useEffect(() => {
    axios.get("/api/housing/buildings/names")
      .then(({ data }) => setBuildings(data || []))
      .catch(error => console.error("건물 목록 조회 실패:", error));
  }, []);

  // 공지의 건물 id (전체 공지는 0 또는 null → 0으로 통일)
  const getNoticeBuildingId = (notice) => Number(notice?.targetBuildingId ?? 0);

  // 유형 이름: 전체 공지 / 건물 이름
  const getNoticeTypeName = (notice) => {
    const id = getNoticeBuildingId(notice);
    if (!id) return "전체";
    return buildings.find(b => b.buildingId === id)?.buildingName ?? `건물 #${id}`;
  };

  // 공지사항 필터링
  const filteredNotices = notices.filter((notice) => {
    // 제목 검색
    const matchesKeyword = (notice.title || "")
      .toLowerCase()
      .includes(keyword.toLowerCase());
    if (!matchesKeyword) return false;

    // 전체 선택: 모든 공지
    if (noticeFilter === 0) return true;

    // 특정 건물 선택: 전체 공지 + 그 건물 공지
    const noticeBuildingId = getNoticeBuildingId(notice);
    return noticeBuildingId === 0 || noticeBuildingId === noticeFilter;
  });

  // 페이지 계산
  const totalPages = Math.ceil(filteredNotices.length / pageSize);
  const startIndex = (page - 1) * pageSize;
  const currentNotices = filteredNotices.slice(startIndex, startIndex + pageSize);

  // 검색어 변경
  const handleSearch = (e) => {
    setKeyword(e.target.value);
    setPage(1);
  };

  // 건물 필터 변경
  const handleFilter = (e) => {
    setNoticeFilter(Number(e.target.value));
    setPage(1);
  };

  // 날짜 표시
  const formatDate = (date) => {
    if (!date) return "-";
    const parsed = new Date(date);
    if (Number.isNaN(parsed.getTime())) return "-";
    return [
      String(parsed.getFullYear()).slice(-2),
      String(parsed.getMonth() + 1).padStart(2, "0"),
      String(parsed.getDate()).padStart(2, "0")
    ].join(".");
  };

  // 주소의 id가 바뀔 때마다 상세 조회
  useEffect(() => {
    if (!id) {
      setSelected(null);
      return;
    }
    noticeApi.findById(id)
      .then((res) => setSelected(res.data))
      .catch((error) => {
        console.error(error);
        alert(error.response?.data?.message ?? "공지사항 조회에 실패했습니다.");
        navigate('/notice', { replace: true });
      });
  }, [id]);

  // 상세 열기 = 상세 주소로 이동
  const openDetail = (noticeId) => {
    navigate(`/notice/${noticeId}`);
  };

  // 이전글 / 다음글 (목록이 최신순이라고 가정)
  const selectedIndex = selected
    ? filteredNotices.findIndex((notice) => String(notice.id) === String(selected.id))
    : -1;

  const previousNotice =
    selectedIndex >= 0 ? filteredNotices[selectedIndex + 1] || null : null;

  const nextNotice =
    selectedIndex > 0 ? filteredNotices[selectedIndex - 1] || null : null;

  // 페이지 변경
  const changePage = (nextPage) => {
    setPage(nextPage);
  };

  return (
    <div className={styles.container}>
      <PageTitle title={selected && id ? `Trustay - ${selected.title}` : "Trustay - 공지사항"} />

      <Header
        headerClass="dark-header has-border"
        logoBlack={false}
        logoWhite={true}
        headerMenusClass="mx-auto"
        btnClass="btn btn-outline-main btn-outline-main-dark btn-outline-main-dark d-lg-block d-none"
        btnLink="/add-new-listing"
        btnText="공지사항"
        spanClass="icon-right text-gradient"
        showHeaderBtn={true}
        showOffCanvasBtn={false}
        offCanvasBtnClass=""
        showContactNumber={false}
      />

      <Breadcrumb
        pageTitle="공지사항"
        pageName="공지사항"
      />

      {mode === "list" ? (

        <main className={styles.noticeContainer}>

          {/* 검색 및 필터 */}
          <div className={styles.searchArea}>

            <select value={noticeFilter} onChange={handleFilter}>
              <option value={0}>전체</option>
              {buildings.map((building) => (
                <option key={building.buildingId} value={building.buildingId}>
                  {building.buildingName}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="검색어를 입력하세요"
              value={keyword}
              onChange={handleSearch}
            />

            <button onClick={() => setPage(1)}>
              검색
            </button>

          </div>

          {/* 공지사항 목록 */}
          <table className={styles.noticeTable}>

            <thead>
              <tr>
                <th>no</th>
                <th>공지제목</th>
                <th>유형</th>
                <th>작성일</th>
              </tr>
            </thead>

            <tbody>
              {currentNotices.length > 0 ? (
                currentNotices.map((notice, index) => (
                  <tr key={notice.id}>
                    <td>{startIndex + index + 1}</td>

                    <td className={styles.titleCell}>
                      <button
                        className={styles.titleButton}
                        onClick={() => openDetail(notice.id)}
                      >
                        {notice.title}
                      </button>
                    </td>

                    <td>{getNoticeTypeName(notice)}</td>

                    <td>
                      {formatDate(notice.createdAt ?? notice.createdDate ?? notice.regDate)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="4" className={styles.empty}>
                    공지사항이 없습니다.
                  </td>
                </tr>
              )}
            </tbody>

          </table>

          {/* 페이지네이션 */}
          {totalPages > 0 && (
            <div className={styles.pagination}>
              {Array.from({ length: totalPages }, (_, index) => index + 1).map((num) => (
                <button
                  key={num}
                  className={page === num ? styles.activePage : ""}
                  onClick={() => changePage(num)}
                >
                  {num}
                </button>
              ))}
            </div>
          )}

        </main>

      ) : (

        <main className={styles.detailContainer}>

          {selected && (
            <article className={styles.detail}>

              <h2 className={styles.detailTitle}>
                {selected.title}
              </h2>

              <div className={styles.detailMeta}>
                <span>{getNoticeTypeName(selected)}</span>
                <span className={styles.metaDivider}>|</span>
                <span>
                  {formatDate(selected.createdAt ?? selected.createdDate ?? selected.regDate)}
                </span>
              </div>

              <div className={styles.detailLine} />

              {/* 에디터로 쓴 HTML 내용 (위험한 태그는 제거) */}
              <div
                className={styles.detailContent}
                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(selected.content ?? '') }}
              />

              <div className={styles.postNavigation}>

                <div className={styles.postNavItem}>
                  <span>이전글 ▲</span>
                  {previousNotice ? (
                    <button onClick={() => openDetail(previousNotice.id)}>
                      {previousNotice.title}
                    </button>
                  ) : (
                    <span>이전 공지사항이 없습니다.</span>
                  )}
                </div>

                <div className={styles.postNavItem}>
                  <span>다음글 ▼</span>
                  {nextNotice ? (
                    <button onClick={() => openDetail(nextNotice.id)}>
                      {nextNotice.title}
                    </button>
                  ) : (
                    <span>다음 공지사항이 없습니다.</span>
                  )}
                </div>

              </div>

            </article>
          )}

        </main>

      )}

      <Footer />

    </div>
  );
}

export default UserNotice;