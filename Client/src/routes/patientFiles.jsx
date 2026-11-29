import {useState, useEffect} from "react";
import {useParams} from "react-router-dom";
import {Snackbar, Alert} from "@mui/material";
import { Download, Delete, UploadFile, TextSnippet } from "@mui/icons-material";
import { yellow } from "@mui/material/colors";
import { IconButton, Stack, Skeleton } from "@mui/material";
import moment from 'moment';


function PatientFiles() {
    const [open, setOpen] = useState(false);
    const [action, setAction] = useState(''); // State to track which route to search for
    const [loading, setLoading] = useState(false); // State to track loading status
    const [patientFiles, setPatientFiles] = useState([]); // State to store patient files
    const [practitionerNames, setPractitionerNames] =useState([]);
    const {patientId} = useParams();
    const practitionerId = sessionStorage.selectedProvider;

    useEffect(() => {
        setLoading(true);
        const fetchData = async () => {
            try{
                const response = await fetch(`http://localhost:5000/api/files/${patientId}`)
                if(!response.ok) {
                    throw new Error("Failed to fetch files for this patient.");
                        }
        const data = await response.json();
        console.log("files", data);
        setPatientFiles(data);
      }catch(error) {
        console.error(error);
      } finally{
        setLoading(false);
      }
        };
        fetchData();
    }, [patientFiles.length]);

    useEffect(() => {
    const fetchPractitioners = async () => {
        const practitionerIds = [
            ...new Set(patientFiles.map(file => file.practitionerId))
        ];

        try {
            const results = await Promise.all(
                practitionerIds.map(async (id) => {
                    const response = await fetch(
                        `https://hapi.fhir.org/baseR4/Practitioner/${id}`
                    );

                    if (!response.ok) {
                        throw new Error(`Failed to fetch practitioner ${id}`);
                    }

                    const data = await response.json();

                    return {
                        id,
                        name: data.name?.[0]
                            ? `${data.name[0].given?.join(' ') || ''} ${data.name[0].family || ''}`.trim()
                            : 'Unknown Practitioner'
                    };
                })
            );

            const names = Object.fromEntries(
                results.map(item => [item.id, item.name])
            );

            setPractitionerNames(names);

        } catch (error) {
            console.error('Error fetching practitioners:', error);
        }
    };

    if (patientFiles.length > 0) {
        fetchPractitioners();
    }
}, [patientFiles]);


    const handleClose = (e, reason) => {
        if (reason === 'clickaway') {
            return;
        }       
        setOpen(false); 
    }

    const handleFileUpload = (e) => {
        const file = document.forms[0].submit() ; // autosubmit form on upload
        setOpen(true); // Show the success Snackbar
    };

    const handleDelete = async(fileId) => {
          if(!window.confirm("Are you sure you want to delete this file?")) return;
  try {
    const response = await fetch(`http://localhost:5000/api/file/${fileId}/delete`, {
      method: "POST"
    });
    if(!response.ok) {
      throw new Error("error deleting note");
    }
    setPatientFiles(prev=>prev.filter(file=>file.id!==fileId))
    const data = await response.json()
  } catch(error){
    console.error(error)
  } 
    }

    const handleDownload = (file) => {
    const blob = new Blob(
        [new Uint8Array(file.data)],
        { type: 'application/pdf' }
    );

    const url = window.URL.createObjectURL(blob);

    const link = document.createElement('a');
    link.href = url;
    link.download = file.fileName;

    document.body.appendChild(link);
    link.click();

    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
};

 // TailwindCSS generated with help of GenAI
    return (
        <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6 lg:px-8">
            <div className="mx-auto max-w-6xl space-y-8">

                {/* Page Header */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900">
                            Patient Files
                        </h1>
                        <p className="mt-2 text-sm text-gray-500">
                            View, upload, and manage patient documents.
                        </p>
                    </div>

                    {/* File Upload */}
                    <form
                        action="http://localhost:5000/api/files/upload"
                        method="POST"
                        encType="multipart/form-data"
                    >
                        {/* hidden inputs to match up with backend */}
                        <input
                        type="hidden"
                        name="patientId"
                        value={patientId}
                        />

                         <input
                        type="hidden"
                        name="practitionerId"
                        value={practitionerId}
                        />

                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 focus-within:outline-none focus-within:ring-2 focus-within:ring-blue-500 focus-within:ring-offset-2">
                            <UploadFile fontSize="small" />
                            Upload File
                            <input
                                type="file"
                                name = "file"
                                className="sr-only"
                                onChange={handleFileUpload}
                            />
                        </label>
                    </form>
                </div>

                {/* Upload Notification */}
                <Snackbar
                    open={open}
                    autoHideDuration={3000}
                    onClose={handleClose}
                    anchorOrigin={{ vertical: "bottom", horizontal: "right" }}
                >
                    <Alert
                        onClose={handleClose}
                        severity="success"
                        variant="filled"
                        sx={{ width: "100%" }}
                    >
                        File uploaded successfully!
                    </Alert>
                </Snackbar>

                {/* Patient Files Section */}
                <section className="rounded-xl border border-gray-200 bg-white shadow-sm">
                    <div className="flex items-center justify-between border-b border-gray-200 px-6 py-5">
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900">
                                Uploaded Files
                            </h2>
                            <p className="mt-1 text-sm text-gray-500">
                                Your patient's uploaded documents
                            </p>
                        </div>

                        <span className="rounded-full bg-gray-100 px-3 py-1 text-sm font-medium text-gray-600">
                            {patientFiles.length} files
                        </span>
                    </div>

                    <div className="p-6">

                        {/* Loading Skeletons */}
                        {loading ? (
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                {[...Array(3)].map((_, index) => (
                                    <div
                                        key={index}
                                        className="rounded-lg border border-gray-200 p-5"
                                    >
                                        <Skeleton variant="rectangular" width={44} height={44} />
                                        <Skeleton variant="text" width="65%" height={30} className="mt-3" />
                                        <Skeleton variant="text" width="40%" />
                                        <Skeleton variant="text" width="80%" />
                                        <div className="mt-4 flex gap-2">
                                            <Skeleton variant="circular" width={32} height={32} />
                                            <Skeleton variant="circular" width={32} height={32} />
                                            <Skeleton variant="circular" width={32} height={32} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : patientFiles.length > 0 ? (

                            /* File Cards */
                            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                                {patientFiles.map((file) => (
                                    <div
                                        key={file.id}
                                        className="group flex flex-col rounded-xl border border-gray-200 bg-white p-5 transition duration-200 hover:border-blue-200 hover:shadow-md"
                                    >
                                        <div className="flex items-start justify-between">
                                            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-50 text-blue-600">
                                                <TextSnippet />
                                            </div>

                                            <span className="rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-600">
                                                Patient Document
                                            </span>
                                        </div>

                                        <div className="mt-4 min-w-0 flex-1">
                                            <h3 className="truncate text-base font-semibold text-gray-900">
                                                {file.fileName}
                                            </h3>

                                            <p className="mt-1 text-sm text-gray-500">
                                                {(file.fileSize/1024).toFixed(2)} KB
                                            </p>

                                            <div className="mt-4 space-y-2 border-t border-gray-100 pt-3">
                                                <p className="text-sm text-gray-500">
                                                    <span className="font-medium text-gray-700">Uploaded:</span>{" "}
                                                    {moment(file.createdAt).format("MMMM DD, YYYY")}
                                                </p>

                                                <p className="text-sm text-gray-500">
                                                    <span className="font-medium text-gray-700">Uploaded by:</span>{" "}
                                                    {practitionerNames[file.practitionerId] || 'Loading...'}
                                                </p>
                                            </div>
                                        </div>

                                        {/* File Actions */}
                                        <div className="mt-4 flex items-center justify-between border-t border-gray-100 pt-3">
                                            <span className="text-xs font-medium text-gray-400">
                                                File actions
                                            </span>

                                            <Stack direction="row" spacing={0.5}>
                                                <IconButton
                                                    onClick={() => handleDownload(file)}
                                                    color="primary"
                                                    size="small"
                                                    title="Download file"
                                                >
                                                    <Download fontSize="small" />
                                                </IconButton>

                                                <IconButton
                                                    color="error"
                                                    size="small"
                                                    title="Delete file"
                                                    onClick={()=>handleDelete(file.id)}
                                                >
                                                    <Delete fontSize="small" />
                                                </IconButton>
                                            </Stack>
                                        </div>
                                    </div>
                                ))}
                            </div>

                        ) : (

                            /* Empty State */
                            <div className="flex flex-col items-center justify-center py-16 text-center">
                                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gray-100 text-gray-400">
                                    <TextSnippet sx={{ fontSize: 32 }} />
                                </div>

                                <h3 className="mt-4 text-lg font-semibold text-gray-900">
                                    No patient files yet
                                </h3>

                                <p className="mt-2 max-w-sm text-sm text-gray-500">
                                    Upload patient documents to make them available here.
                                </p>
                            </div>
                        )}
                    </div>
                </section>
            </div>
        </main>
    );
}  

export default PatientFiles;