
import axios from "axios";

const BASE_URL = "/api/community/notice";

const noticeApi = {
  // 전체 공지사항 조회
  findAll: () =>
    axios.get(`${BASE_URL}/list`),

  // 활성화된 전체 공지사항 조회
  findActive: () =>
    axios.get(`${BASE_URL}/active`),

  // 건물별 공지사항 조회
  findByBuilding: (buildingId) =>
    axios.get(`${BASE_URL}/building/${buildingId}`),

  // 공지사항 상세 조회
  findById: (id) =>
    axios.get(`${BASE_URL}/${id}`),

  // 관리자 공지사항 전체 목록 조회
  findAllForAdmin: (role) =>
    axios.get(`${BASE_URL}/admin/list`, {
      headers: {
        "X-MEMBER-ROLE": role
      }
    }),

  // 관리자 공지사항 상세 조회
  findByIdForAdmin: (id, role) =>
    axios.get(`${BASE_URL}/admin/${id}`, {
      headers: {
        "X-MEMBER-ROLE": role
      }
    }),

  // 공지사항 등록
  create: (data, role) =>
    axios.post(`${BASE_URL}/create`, data, {
      headers: {
        "X-MEMBER-ROLE": role,
      }
    }),

  // 공지사항 수정
  update: (id, data, role) =>
    axios.put(`${BASE_URL}/${id}`, data, {
      headers: {
        "X-MEMBER-ROLE": role,
      }
    }),

  // 공지사항 삭제
  delete: (id, role) =>
    axios.delete(`${BASE_URL}/${id}`, {
      headers: {
        "X-MEMBER-ROLE": role
      }
    }),

  // 최신순 4개 조회
  getLatest: (type, status) =>
    axios.get(`${BASE_URL}/latest`, {
      params: { type, status }
    }),

  // 회원별 공지 읽음 내역 조회
  findByMemberId: (memberId, role) =>
    axios.get(`${BASE_URL}/read/member/${memberId}`, {
      headers: {
        "X-MEMBER-ROLE": role
      }
    }),

  // 공지별 읽은 회원 목록 조회
  findAllByNoticeId: (noticeId, role) =>
    axios.get(`${BASE_URL}/read/notice/${noticeId}`, {
      headers: {
        "X-MEMBER-ROLE": role
      }
    })
};

export default noticeApi;
