"use client"
import React, { useState } from 'react'
import QuestionForm from './QuestionForm'
import QuestionList from './QuestionList'


type QuestionWrapperProps = {
  postId: number | null;
};

function QuestionWarpper( {postId}:QuestionWrapperProps ) {

  const [quesId,setQuesId] = useState<string | null >(null)

  console.log(quesId)


  const [refreshKey, setRefreshKey] = useState(0);

  const handleRefresh = () => {
    setRefreshKey((prev) => prev + 1);
  };

  // id is quiz id 
  // On sucess it will refersh Question List 
  // QuesID is for editing question 
  // SetQuestId to set null
  // second SetQuestId to set for id //

  return (
   <>
   <QuestionForm id ={postId} onSuccess={handleRefresh} quesId={quesId} setQuesId={setQuesId} />
   <QuestionList id ={postId} key={refreshKey} setQuesId ={setQuesId} />
   </>
  )
}

export default QuestionWarpper