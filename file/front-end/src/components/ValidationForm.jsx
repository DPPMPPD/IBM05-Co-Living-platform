import React from 'react';
import { Formik, useFormik, Form, Field, ErrorMessage } from "formik";
import * as yup from "yup";
import { ToastContainer, toast } from 'react-toastify';

const ValidationForm = (props) => {
    
    const formik = useFormik({
        initialValues: {
          name: "",
          phone: "",
          email: "",
          address: "",
          message: "",
        },
        // Validate by Yup
        validationSchema: yup.object({
            name: yup.string().min(3, "너무 짧습니다! 최소 3자 이상 입력해주세요").required(),
            phone: yup.string().required(),
            address: yup.string().min(3, "너무 짧습니다! 최소 3자 이상 입력해주세요").required(),
            email: yup.string().email("유효하지 않은 이메일입니다! 올바른 이메일을 입력해주세요").required(),
            message: yup .string().min(5, "메시지는 최소 5자 이상이어야 합니다"),
        }),
    
        onSubmit: (values, { resetForm }) => {
          // alert(JSON.stringify(values, null, 2));
          resetForm({ values: "" });
          toast.success("성공적으로 제출되었습니다!", {
            theme: "colored",
          });
        },
    });

    // Render Errors Code Start
    const renderNameError = formik.touched.name && formik.errors.name && (
        <span className="text-danger">{formik.errors.name}</span>
    );
    const renderPhoneError = formik.touched.phone &&
        formik.errors.phone && (
        <span className="text-danger">{formik.errors.phone}</span>
    );
    const renderEmailError = formik.touched.email && formik.errors.email && (
        <span className="text-danger">{formik.errors.email}</span>
    );

    const renderAddressError = formik.touched.address && formik.errors.address && (
        <span className="text-danger">{formik.errors.address}</span>
    );
    
    const renderMessageError = formik.touched.message &&
        formik.errors.message && (
        <span className="text-danger">{formik.errors.message}</span>
    );
    // Render Errors Code End
    
    return (
        <>
            <form action="#" onSubmit={formik.handleSubmit}>
                <div className="row gy-30">
                    <div className={props.colClass}>
                        {
                            props.renderLabel && (
                                <label htmlFor="name" className={`form-label ${props.labelClass}`}>이름</label>
                            )
                        }
                        <div className="position-relative">
                            <input
                                type="text"
                                placeholder="이름"
                                name='name'
                                id='name'
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.name}
                                className={`${props.inputClass} ${
                                    formik.touched.name && formik.errors.name ? "is-invalid" : ""
                                }`}
                            />
                            <span className={`input-icon ${props.iconSpanClass}`}><i className="fas fa-user"></i></span>
                        </div>
                        {renderNameError}
                    </div>

                    <div className={props.colClass}>
                        {
                            props.renderLabel && (
                                <label htmlFor="phone" className={`form-label ${props.labelClass}`}>전화번호</label>
                            )
                        }
                        <div className="position-relative">
                            <input
                                type="tel"
                                placeholder="전화번호"
                                name='phone'
                                id='phone'
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.phone}
                                className={`${props.inputClass} ${
                                    formik.touched.phone && formik.errors.phone ? "is-invalid" : ""
                                }`}
                            />
                            <span className={`input-icon ${props.iconSpanClass}`}><i className="fas fa-phone"></i></span>
                        </div>
                        {renderPhoneError}
                    </div>

                    <div className={props.colClass}>
                        {
                            props.renderLabel && (
                                <label htmlFor="email" className={`form-label ${props.labelClass}`}>이메일</label>
                            )
                        }
                        <div className="position-relative">
                            <input
                                type="email"
                                placeholder="이메일"
                                name='email'
                                id='email'
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.email}
                                className={`${props.inputClass} ${
                                    formik.touched.email && formik.errors.email ? "is-invalid" : ""
                                }`}
                            />
                            <span className={`input-icon ${props.iconSpanClass}`}><i className="fas fa-paper-plane"></i></span>
                        </div>
                        {renderEmailError}
                    </div>

                    <div className={props.colClass}>
                        {
                            props.renderLabel && (
                                <label htmlFor="address" className={`form-label ${props.labelClass}`}>주소</label>
                            )
                        }
                        <div className="position-relative">
                            <input
                                type="text"
                                placeholder="주소"
                                name='address'
                                id='address'
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.address}
                                className={`${props.inputClass} ${
                                    formik.touched.address && formik.errors.address ? "is-invalid" : ""
                                }`}
                            />
                            <span className={`input-icon ${props.iconSpanClass}`}><i className="fas fa-map-marker-alt"></i></span>
                        </div>
                        {renderAddressError}
                    </div>

                    <div className="col-lg-12">
                        {
                            props.renderLabel && (
                                <label htmlFor="message" className={`form-label ${props.labelClass}`}>메시지</label>
                            )
                        }
                        <div className="position-relative">
                            <textarea
                                placeholder="메시지를 입력하세요.."
                                name='message'
                                id='message'
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.message}
                                className={`${props.inputClass} ${
                                    formik.touched.message && formik.errors.message ? "is-invalid" : ""
                                }`}
                            >
                            </textarea>
                            <span className={`input-icon ${props.iconSpanClass}`}><i className="fas fa-envelope"></i></span>
                        </div>
                        {renderMessageError}
                    </div>

                    <div className="col-lg-12">
                        <button type="submit" className="btn btn-main w-100"> 메시지 보내기 </button>
                    </div>
                </div>
            </form>   
        </>
    );
};

export default ValidationForm;